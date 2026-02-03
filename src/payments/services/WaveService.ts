import fetch from "node-fetch";
import Commande from "../models/commande.model";

// --- Interfaces ---

// Structure attendue de l'objet commande passé en paramètre
interface ICommande {
    id: number;
    montant: number;
    [key: string]: any; // Permet d'accéder à d'autres champs si nécessaire
}

// Structure de la réponse renvoyée par l'API Wave
interface IWaveApiResponse {
    id: string;          // Session ID nécessaire pour la mise à jour
    wave_launch_url: string; // Le lien de paiement
}

class WaveService {
    private readonly apiKey: string;
    private readonly merchantId: string;
    private readonly baseUrl: string;

    constructor() {
        // L'opérateur '!' assure à TypeScript que ces variables sont bien définies dans .env
        this.apiKey = process.env.WAVE_API_KEY!;
        this.merchantId = process.env.WAVE_AGGREGATED_MERCHANT_ID!;
        this.baseUrl = "https://api.wave.com/v1/checkout/sessions";
    }

    /**
     * Générer un lien de paiement Wave
     */
    async generatePaymentLink(commande: ICommande): Promise<{ wave_launch_url: string } | { error: string }> {
        try {
            const callbackUrl = `${process.env.APP_URL}/api/wave/callback/${commande.id}`;

            const payload = {
                amount: commande.montant,
                currency: "XOF",
                aggregated_merchant_id: this.merchantId,
                client_reference: commande.id,
                success_url: callbackUrl,
                error_url: callbackUrl
            };

            const response = await fetch(this.baseUrl, {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${this.apiKey}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(payload)
            });

            // On caste la réponse pour bénéficier de l'autocomplétion sur 'id' et 'wave_launch_url'
            const data = await response.json() as IWaveApiResponse;

            console.log("Wave API Response:", {
                status: response.status,
                data
            });

            if (response.status !== 200 || !data.wave_launch_url) {
                return {
                    error: "Impossible de générer le lien de paiement",
                    // response: data // Optionnel si vous souhaitez renvoyer les détails de l'erreur Wave
                };
            }

            // ✅ Mise à jour de la commande
            // Si votre modèle Commande est typé, TypeScript vérifiera que 'updateById' existe.
            await Commande.updateById(commande.id, {
                wave_session_id: data.id
            });

            return {
                wave_launch_url: data.wave_launch_url
            };

        } catch (error) {
            console.error("WaveService error:", error);

            return {
                error: "Erreur lors de l'appel à l'API Wave"
            };
        }
    }
}

export default WaveService;