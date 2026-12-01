import{Router}  from 'express'
import{FarmeraddProduct, AdminlistOfProducts,AdminsingleProduct,FarmerAndAdminUpdateProduct,
     FarmerAndAdminremoveProduct, FarmerGetHisProduct,} from "../Controlers/Product.controler.js"
import { upload } from '../Middleware/Multer.js'
import {adminAuth} from '../Middleware/admin.auth.js'
import { verifyjwt } from '../Middleware/auth.middleware.js'

const routerofProduct= Router()
routerofProduct.route("/all-products").get(AdminlistOfProducts)
routerofProduct.route("/farmer-all-products").post(FarmerGetHisProduct)

routerofProduct.route("/add-product").post(
  verifyjwt,
  upload.single("image"),

  (req, res, next) => {
    console.log("========== ADD PRODUCT REQUEST ==========");
    console.log("Request Body:", req.body);
    console.log("Uploaded File:", req.file);
    console.log("User:", req.user);
    console.log("Request Headers:", req.headers);
    console.log("==========================================");

    next();
  },

  FarmeraddProduct
);

routerofProduct.route("/admin/:productId").delete(FarmerAndAdminremoveProduct)
routerofProduct.route("/admin-delete/:productId").post(FarmerAndAdminremoveProduct)
routerofProduct.route("/farmer/:productId").delete(verifyjwt,FarmerAndAdminremoveProduct)
routerofProduct.route("/product/:productId").get(AdminsingleProduct)
routerofProduct.route("/update").post(upload.single("image"),FarmerAndAdminUpdateProduct)
   
export default routerofProduct
