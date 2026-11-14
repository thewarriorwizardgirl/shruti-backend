import { Router } from "express";
import { createCrudController } from "../controllers/createReadController.js";
import { login } from "../controllers/adminAuthController.js";
import { createUploadSignature } from "../controllers/cloudinaryController.js";
import { requireAdmin } from "../middleware/requireAdmin.js";
import { ArtworkCard } from "../models/ArtworkCard.js";
import { SummerCampImage } from "../models/SummerCampImage.js";
import { SummerCampVideo } from "../models/SummerCampVideo.js";
import { TraditionalArtCard } from "../models/TraditionalArtCard.js";

export const contentRoutes = Router();

const artworkCards = createCrudController(ArtworkCard, [
  "imageUrl",
  "imagePublicId",
  "imageAlt",
  "title",
  "description",
  "price",
  "type",
  "sortOrder",
  "isPublished",
]);
const traditionalArtCards = createCrudController(TraditionalArtCard, [
  "imageUrl",
  "imagePublicId",
  "imageAlt",
  "title",
  "description",
  "price",
  "type",
  "sortOrder",
  "isPublished",
]);
const summerCampVideos = createCrudController(SummerCampVideo, [
  "videoUrl",
  "videoPublicId",
  "thumbnailUrl",
  "thumbnailAlt",
  "title",
  "description",
  "date",
  "sortOrder",
  "isPublished",
]);
const summerCampImages = createCrudController(SummerCampImage, [
  "imageUrl",
  "imagePublicId",
  "imageAlt",
  "title",
  "description",
  "date",
  "section",
  "sortOrder",
  "isPublished",
]);

contentRoutes.post("/admin/login", login);

contentRoutes.get("/artwork-cards", artworkCards.getAll);
contentRoutes.get("/artwork-cards/:id", artworkCards.getById);
contentRoutes.get("/traditional-art-cards", traditionalArtCards.getAll);
contentRoutes.get("/traditional-art-cards/:id", traditionalArtCards.getById);
contentRoutes.get("/summer-camp-videos", summerCampVideos.getAll);
contentRoutes.get("/summer-camp-videos/:id", summerCampVideos.getById);
contentRoutes.get("/summer-camp-images", summerCampImages.getAll);
contentRoutes.get("/summer-camp-images/:id", summerCampImages.getById);

contentRoutes.use("/admin", requireAdmin);
contentRoutes.post("/admin/uploads/signature", createUploadSignature);

const adminRoutes = [
  ["/artwork-cards", artworkCards],
  ["/traditional-art-cards", traditionalArtCards],
  ["/summer-camp-videos", summerCampVideos],
  ["/summer-camp-images", summerCampImages],
] as const;

for (const [path, controller] of adminRoutes) {
  contentRoutes.get(`/admin${path}`, controller.getAllForAdmin);
  contentRoutes.post(`/admin${path}`, controller.create);
  contentRoutes.put(`/admin${path}/:id`, controller.update);
  contentRoutes.delete(`/admin${path}/:id`, controller.remove);
}
