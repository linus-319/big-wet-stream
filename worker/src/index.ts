export default {
	async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
		await env.MUSIC.put("_debug/hello.txt", "hello from R2!");

		const obj = await env.MUSIC.get("_debug/hello.txt");
		const text = await obj?.text();

		return new Response(
			JSON.stringify({ ok: true, value: text }, null, 2),
			{ headers: { "Content-Type": "application/json" } }
		);
	},
} satisfies ExportedHandler<Env>;
