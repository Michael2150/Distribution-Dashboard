import { Router, Request, Response } from "express";
import { z } from "zod";
import pgPool from "../db";
import redisClient from "../redis";
import { User } from "../types";

const router = Router();

const CACHE_TTL = 60;

const CreateUserSchema = z.object({
    name: z.string().min(1),
    email: z.string().email(),
});

const UpdateUserSchema = z.object({
    name: z.string().min(1).optional(),
    email: z.string().email().optional(),
}).refine((data) => data.name || data.email, {
    message: "Provide at least one field to update",
});

// GET /data/:id — fetch user by ID (cache-aside)
router.get("/:id", async (req: Request, res: Response) => {
    const { id } = req.params;
    const cacheKey = "user:" + id;

    try {
        const cached = await redisClient.get(cacheKey);
        if (cached) {
            return res.json({ source: "cache", data: JSON.parse(cached) as User });
        }

        const result = await pgPool.query<User>("SELECT * FROM users WHERE id = $1", [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: "User not found" });
        }

        const user = result.rows[0];
        await redisClient.set(cacheKey, JSON.stringify(user), { EX: CACHE_TTL });

        return res.json({ source: "db", data: user });
    } catch (err) {
        console.error("GET /data/:id error", err);
        return res.status(500).json({ error: "Internal server error" });
    }
});

// POST /data — create a new user
router.post("/", async (req: Request, res: Response) => {
    const parsed = CreateUserSchema.safeParse(req.body);
    if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.flatten() });
    }

    const { name, email } = parsed.data;

    try {
        const result = await pgPool.query<User>(
            "INSERT INTO users (name, email) VALUES ($1, $2) RETURNING *",
            [name, email]
        );

        return res.status(201).json({ data: result.rows[0] });
    } catch (err: any) {
        if (err.code === "23505") {
            return res.status(409).json({ error: "Email already exists" });
        }
        console.error("POST /data error", err);
        return res.status(500).json({ error: "Internal server error" });
    }
});

// PATCH /data/:id — update a user, invalidate cache
router.patch("/:id", async (req: Request, res: Response) => {
    const parsed = UpdateUserSchema.safeParse(req.body);
    if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.flatten() });
    }

    const { id } = req.params;
    const { name, email } = parsed.data;

    try {
        const fields: string[] = [];
        const values: any[] = [];
        let i = 1;

        if (name)  { fields.push("name = $" + i++);  values.push(name); }
        if (email) { fields.push("email = $" + i++); values.push(email); }
        values.push(id);

        const result = await pgPool.query<User>(
            "UPDATE users SET " + fields.join(", ") + " WHERE id = $" + i + " RETURNING *",
            values
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: "User not found" });
        }

        await redisClient.del("user:" + id);

        return res.json({ data: result.rows[0] });
    } catch (err) {
        console.error("PATCH /data/:id error", err);
        return res.status(500).json({ error: "Internal server error" });
    }
});

// DELETE /data/:id — delete a user, invalidate cache
router.delete("/:id", async (req: Request, res: Response) => {
    const { id } = req.params;

    try {
        const result = await pgPool.query<User>(
            "DELETE FROM users WHERE id = $1 RETURNING *",
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: "User not found" });
        }

        await redisClient.del("user:" + id);

        return res.status(204).send();
    } catch (err) {
        console.error("DELETE /data/:id error", err);
        return res.status(500).json({ error: "Internal server error" });
    }
});

export default router;
