import { z } from "zod";
import { RideType, PaymentMethod } from "@prisma/client";

export const rideCreateSchema = z.object({
    clientId: z.string().min(1, "Client ID requis"),
    pickupLat: z.number().min(-90).max(90),
    pickupLng: z.number().min(-180).max(180),
    pickupAddress: z.string().min(5, "Adresse de départ requise"),
    dropoffLat: z.number().min(-90).max(90),
    dropoffLng: z.number().min(-180).max(180),
    dropoffAddress: z.string().min(5, "Adresse d'arrivée requise"),
    type: z.nativeEnum(RideType).default(RideType.VTC_AXEL),
    paymentMethod: z.nativeEnum(PaymentMethod).default(PaymentMethod.CASH), // Default to CASH for safety
    estimatedDuration: z.number().optional(),
});
