import { Request, Response } from 'express';
import WaveService from "../services/WaveService";
import Commande from "../models/commande.model";

// Interface pour typer le corps de la requête (req.body)
interface ICreateOrderBody {
    user_id: number;
    prestataire_id: number;
    montant: number;
}

// Interface représentant la structure d'une Commande (à adapter selon votre vrai modèle)
interface ICommande {
    id: number;
    user_id: number;
    prestataire_id: number;
    montant: number;
    statut: boolean;
    moyen_paiement: string;
    createdAt?: Date;
    updatedAt?: Date;
}

class PaymentController {
    private waveService: WaveService;

    constructor() {
        this.waveService = new WaveService();
    }

    /**
     * Créer une commande et générer un lien de paiement Wave
     */
    async createOrder(req: Request<{}, {}, ICreateOrderBody>, res: Response): Promise<void> {
        try {
            const { user_id, prestataire_id, montant } = req.body;

            // ✅ Validation
            if (!user_id || !prestataire_id || !montant) {
                res.status(400).json({
                    message: "Tous les champs sont obligatoires"
                });
                return; // Important pour arrêter l'exécution après l'envoi de la réponse
            }

            if (isNaN(montant) || montant < 100) {
                res.status(400).json({
                    message: "Le montant doit être numérique et >= 100"
                });
                return;
            }

            // ✅ Création de la commande
            // Note: Si votre modèle Commande est déjà typé avec Sequelize/TypeORM, le cast 'as ICommande' peut ne pas être nécessaire.
            const commande = await Commande.create({
                user_id,
                prestataire_id,
                montant,
                statut: false,
                moyen_paiement: "wave"
            }) as unknown as ICommande;

            // ✅ Génération du lien Wave
            // On suppose que generatePaymentLink retourne une chaîne de caractères (string)
            const result = await this.waveService.generatePaymentLink(commande);

            if ('error' in result) {
                res.status(500).json({
                    message: result.error
                });
                return;
            }

            const paymentLink = result.wave_launch_url;

            res.status(201).json({
                commande_id: commande.id,
                payment_link: paymentLink
            });

        } catch (error) {
            console.error("Erreur createOrder :", error);

            res.status(500).json({
                message: "Erreur serveur"
            });
        }
    }
}

export default new PaymentController();