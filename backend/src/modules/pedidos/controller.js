import {z} from "zod";
import {service} from "./service.js";
export const list=async(req,res,next)=>{try{res.json({orders:await service.mine(req.user.sub)})}catch(e){next(e)}};
export const detail=async(req,res,next)=>{try{res.json({order:await service.detail(req.params.id,req.user.sub)})}catch(e){next(e)}};
export const create=async(req,res,next)=>{try{
  const d=z.object({deliveryType:z.enum(["PICKUP","DELIVERY"]),paymentMethod:z.enum(["QR_TRANSFER","PAY_ON_DELIVERY"]),
    items:z.array(z.object({variantId:z.string().regex(/^\d+$/),quantity:z.number().int().min(1).max(1000)})).min(1).max(100).optional()}).parse(req.body);
  res.status(201).json({order:await service.create(req.user.sub,d)});
}catch(e){next(e)}};
