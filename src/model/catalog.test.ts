import { describe, expect, test } from "bun:test"
import { catalog } from "./catalog.ts"

const data = await catalog()

describe("metric renames", () => {
	test("maps each deprecated metric to the successor the latest release names", () => {
		expect(data.metricRenames.get("k8s.statefulset.desired_pods")).toEqual({
			to: "k8s.statefulset.pod.desired",
			since: expect.any(String),
		})
		expect(data.metricRenames.get("system.network.dropped")?.to).toBe("system.network.packet.dropped")
	})

	test("lists only metrics the latest release deprecates in favour of one that exists", () => {
		const names = new Set(data.semconv.latest.metrics.map((m) => m.name))
		for (const [from, { to }] of data.metricRenames) {
			expect(names.has(from)).toBe(true)
			expect(names.has(to)).toBe(true)
		}
	})

	test("since is a tracked release, never newer than the latest", () => {
		for (const { since } of data.metricRenames.values()) {
			if (since !== null) expect(data.semconv.versions).toContain(since)
		}
	})
})
