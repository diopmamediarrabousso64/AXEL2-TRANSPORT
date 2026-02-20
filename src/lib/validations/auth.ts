import { z } from "zod"

export const loginSchema = z.object({
    email: z.string().email("Email invalide"),
    password: z.string().min(1, "Mot de passe requis"),
})

export const registerSchema = z.object({
    email: z.string().email("Email invalide"),
    password: z.string().min(8, "Le mot de passe doit contenir au moins 8 caractères"),
    name: z.string().min(2, "Le nom est trop court"),
    phone: z.string().optional(),
    role: z.enum(["CLIENT", "DRIVER"]),
    // Champs optionnels pour conducteur
    vehicleType: z.enum(["VTC", "TAXI"]).optional(),
    vehiclePlate: z.string().optional(),
    vehicleModel: z.string().optional(),
}).refine((data) => {
    if (data.role === "DRIVER") {
        return !!data.vehicleType && !!data.vehiclePlate && !!data.vehicleModel
    }
    return true
}, {
    message: "Les informations du véhicule sont requises pour les chauffeurs",
    path: ["vehicleType"], // path of error
})

export const userUpdateSchema = z.object({
    name: z.string().min(2).optional(),
    phone: z.string().optional(),
    currentPassword: z.string().optional(),
    newPassword: z.string().min(8).optional(),
}).refine((data) => {
    if (data.newPassword && !data.currentPassword) {
        return false
    }
    return true
}, {
    message: "Le mot de passe actuel est requis pour changer de mot de passe",
    path: ["currentPassword"],
})
