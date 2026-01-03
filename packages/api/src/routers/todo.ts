import { db } from "@sme-suite/db";
import { todo } from "@sme-suite/db/schema/todo";
import { eq } from "drizzle-orm";
import z from "zod";
import { oc } from "@orpc/contract";
import { createInsertSchema } from "drizzle-zod";


const todoSchema = createInsertSchema(todo);

const getAllTodosContract = oc
  .input(z.void())
  .output(z.array(todoSchema))

export const todoContract = {
  getAll: getAllTodosContract
}
/*
export const todoRouterOld = {
  getAll: publicProcedure.handler(async () => {
    return await db.select().from(todo);
  }),

  create: protectedProcedure
    .input(z.object({ text: z.string().min(1) }))
    .handler(async ({ input }) => {
      return await db.insert(todo).values({
        text: input.text,
      });
    }),

  toggle: publicProcedure
    .input(z.object({ id: z.number(), completed: z.boolean() }))
    .handler(async ({ input }) => {
      return await db.update(todo).set({ completed: input.completed }).where(eq(todo.id, input.id));
    }),

  delete: publicProcedure.input(z.object({ id: z.number() })).handler(async ({ input }) => {
    return await db.delete(todo).where(eq(todo.id, input.id));
  }),
};
*/