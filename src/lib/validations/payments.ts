import { z } from "zod";
import { PaymentMethod } from "@prisma/client";

export const paymentProcessSchema = z.object({
    rideId: z.string().min(1, "Ride ID requis"),
    paymentMethod: z.nativeEnum(PaymentMethod),
    paymentDetails: z.record(z.string(), z.any()).optional(), // For provider specific details (token, phone, etc)
});
