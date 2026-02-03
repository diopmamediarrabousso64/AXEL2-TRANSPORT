import fetch from "node-fetch";

// --- Interfaces pour typer les échanges avec l'API ---

interface OMTokenResponse {
    access_token: string;
    token_type?: string;
    expires_in?: number;
    scope?: string;
}

interface OMQRPayload {
    amount: {
        unit: string;
        value: string; // L'API attend souvent une chaîne pour la valeur
    };
    callbackSuccessUrl: string;
    callbackCancelUrl: string;
    code: string;
    metadata: { order: number | string };
    name: string;
    validity: number;
}

// Interface flexible pour la réponse de succès de l'API
interface OMQRResponse {
    [key: string]: any;
    // Vous pouvez préciser les champs ici si vous les connaissez, ex: qrCode?: string;
}

// --- Service ---

class OrangeMoneyService {
    private readonly omTokenUrl: string;
    private readonly omClientId: string;
    private readonly omClientSecret: string;
    private readonly omUrl: string;
    private readonly omMerchantCode: string;

    constructor() {
        // L'opérateur '!' (non-null assertion) indique à TS que ces variables existent bien.
        // Si vous voulez être plus strict, vous pouvez vérifier process.env.XXX !== undefined.
        this.omTokenUrl = process.env.OM_TOKEN_URL!;
        this.omClientId = process.env.OM_CLIENT_ID!;
        this.omClientSecret = process.env.OM_CLIENT_SECRET!;
        this.omUrl = process.env.OM_API_URL!;
        this.omMerchantCode = process.env.OM_MERCHANT_CODE!;
    }

    /**
     * Récupérer le token Orange Money
     */
    async getTokenOM(): Promise<string | null> {
        try {
            const response = await fetch(this.omTokenUrl, {
                method: "POST",
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded"
                },
                body: new URLSearchParams({
                    client_id: this.omClientId,
                    grant_type: "client_credentials",
                    client_secret: this.omClientSecret
                })
            });

            const data = (await response.json()) as OMTokenResponse;

            return data.access_token || null;

        } catch (error) {
            console.error("Erreur getTokenOM :", error);
            return null;
        }
    }

    /**
     * Générer un QR Code Orange Money
     */
    async generateQrLinkOM(montant: number, orderId: number | string): Promise<OMQRResponse | { error: string }> {
        const token = await this.getTokenOM();
        if (!token) {
            return { error: "Impossible d’obtenir le token" };
        }

        try {
            const callbackUrl = `${process.env.APP_URL}/api/om/callback/${orderId}`;

            const payload: OMQRPayload = {
                amount: {
                    unit: "XOF",
                    value: montant.toString() // Conversion explicite du nombre en chaîne
                },
                callbackSuccessUrl: callbackUrl,
                callbackCancelUrl: callbackUrl,
                code: this.omMerchantCode,
                metadata: { order: orderId },
                name: "WAYALMA",
                validity: 15
            };

            const response = await fetch(
                `${this.omUrl}/api/eWallet/v4/qrcode`,
                {
                    method: "POST",
                    headers: {
                        "Authorization": `Bearer ${token}`,
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(payload)
                }
            );

            const data = (await response.json()) as OMQRResponse;

            if (!response.ok) {
                console.error("Erreur génération QR Orange :", data);
                return { error: "Erreur API Orange Money" };
            }

            return data;

        } catch (error) {
            console.error("OrangeMoneyService error :", error);
            return { error: "Erreur lors de l’appel Orange Money" };
        }
    }
}

export default OrangeMoneyService;