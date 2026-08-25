import type { Metadata } from './types';

async function getLatestMetadata(env: Env) {
    const list = await env.MUSIC.list({
        prefix: "metadata/"
    });

    const versions = list.objects
        .map(obj => {
            const match = obj.key.match(/metadata-(\d+)\.json/);
            if (!match) return null;

            return {
                key: obj.key,
                version: Number(match[1])
            };
        })
        .filter(Boolean) as { key: string; version: number }[];

    if (versions.length === 0) {
        throw new Error("No metadata files found");
    }

    versions.sort((a, b) => b.version - a.version);

    return versions[0].key;
}

export default {
    async fetch(request: Request, env: Env): Promise<Response> {

        const url = new URL(request.url);

        if (url.pathname === "/api/library") {

            try {
                const key = await getLatestMetadata(env);

                const obj = await env.MUSIC.get(key);

                if (!obj) {
                    console.log("Object NOT found");
                    return new Response(
                        JSON.stringify({
                            error: "Metadata not found",
                            code: "METADATA_NOT_FOUND"
                        }),
                        { status: 404 }
                    );
                }

                const text = await obj.text();

                const metadata = JSON.parse(text) as Metadata;

                return new Response(JSON.stringify({
                    artists: metadata.artists,
                    albums: metadata.albums,
                    tracks: metadata.tracks
                }), {
                    headers: {
                        "Content-Type": "application/json",
                        "Cache-Control": "public, max-age=3600",
                        "Access-Control-Allow-Origin": "*"
                    }
                });

            } catch (err) {
                console.error("ERROR:", err);

                return new Response(
                    JSON.stringify({
                        error: "Internal error",
                        code: "INTERNAL_ERROR"
                    }),
                    { status: 500 }
                );
            }
        }

        if (url.pathname.startsWith("/api/media/")) {

            const key = decodeURIComponent( 
                url.pathname.replace("/api/media/", "")
            )

            const obj = await env.MUSIC.get(key, {
                range: request.headers
            })

            if (!obj) {
                return new Response("Not found", { status: 404 })
            }

            const headers = new Headers()

            obj.writeHttpMetadata(headers)
            headers.set("etag", obj.httpEtag)

            headers.set("Accept-Ranges", "bytes")

            headers.set(
                "Access-Control-Allow-Origin",
                "*"
            )

            headers.set(
                "Cache-Control",
                "public, max-age=31536000"
            )

            if (obj.range && "offset" in obj.range && "length" in obj.range) {
                const r = obj.range as { offset: number; length: number }

                const start = r.offset
                const end = r.offset + r.length - 1
                const total = obj.size

                headers.set("Content-Range", `bytes ${start}-${end}/${total}`)
                headers.set("Content-Length", String(r.length))
            }

            return new Response(obj.body, {
                status: obj.range ? 206 : 200,
                headers
            })
        }

        if (url.pathname === "/api/debug/r2-list") {
            const list = await env.MUSIC.list({
                prefix: "library/"
            })

            return new Response(JSON.stringify(list.objects, null, 2), {
                headers: {
                    "Content-Type": "application/json"
                }
            })
        }

        return new Response("Not Found", { status: 404 });
    }
};