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
        // console.log("FETCH HIT");

        const url = new URL(request.url);

        if (url.pathname === "/api/library") {
            // console.log("START /api/library");

            try {
                const key = await getLatestMetadata(env);
                // console.log("Fetching key:", key);

                const obj = await env.MUSIC.get(key);
                // console.log("After get");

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

                // console.log("Object found");

                const text = await obj.text();
                // console.log("After text()");

                const metadata = JSON.parse(text) as Metadata;
                // console.log("After JSON.parse");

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
            // console.log("Range:", request.headers.get("Range"))

            const key = decodeURIComponent( 
                url.pathname.replace("/api/media/", "")
            )

            // console.log("MEDIA REQUEST KEY:", key)

            const obj = await env.MUSIC.get(key, {
                range: request.headers
            })

            // console.log("FOUND OBJECT:", !!obj)

            // console.log("OBJECT SIZE:", obj?.size)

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

            // console.log("OBJ RANGE:", obj.range)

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

        if (url.pathname === "/api/play-counts") {
            const result = await env.DB.prepare(`
                SELECT track_id, play_count
                FROM track_plays
            `).all();

            const map: Record<string, number> = {};

            for (const row of result.results as any[]) {
                map[row.track_id] = row.play_count;
            }

            return Response.json(map, {
                headers: {
                    "Cache-Control": "public, max-age=60",
                    "Access-Control-Allow-Origin": "*"
                }
            });
        }

        if (
            request.method === "POST" &&
            url.pathname.startsWith("/api/tracks/") &&
            url.pathname.endsWith("/play")
        ) {
            const trackId = url.pathname
                .replace("/api/tracks/", "")
                .replace("/play", "")

            await env.DB.prepare(`
                INSERT INTO track_plays (track_id, play_count)
                VALUES (?, 1)
                ON CONFLICT(track_id)
                DO UPDATE SET
                play_count = play_count + 1,
                updated_at = CURRENT_TIMESTAMP
            `)
                .bind(trackId)
                .run()

            return Response.json({ success: true })
        }

        if (
            request.method === "GET" &&
            url.pathname.startsWith("/api/tracks/") &&
            url.pathname.endsWith("/stats")
        ) {
            const trackId = url.pathname
                .replace("/api/tracks/", "")
                .replace("/stats", "")

            const result = await env.DB.prepare(`
                SELECT play_count
                FROM track_plays
                WHERE track_id = ?
            `)
                .bind(trackId)
                .first()

            return Response.json({
                track_id: trackId,
                play_count: result?.play_count ?? 0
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