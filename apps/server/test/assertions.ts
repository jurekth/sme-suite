import { expect } from "bun:test";

export async function expectOrpcError(promise: Promise<unknown>, code: string) {
    try {
        await promise;
    } catch (error) {
        expect((error as { code?: string }).code).toBe(code);
        return;
    }

    throw new Error(`Expected ORPC error ${code}`);
}
