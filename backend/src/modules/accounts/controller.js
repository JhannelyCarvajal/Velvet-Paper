import { z } from "zod";import {service} from "./service.js";
const name=z.string().trim().min(1).max(100).regex(/^[\p{L}]+(?:[ '\u2019-][\p{L}]+)*$/u,"Solo se permiten letras y separadores de nombre.");const email=z.string().trim().email().max(254).transform(v=>v.toLowerCase());const phone=z.string().regex(/^\+591\d{8}$/);const password=z.string().min(9).regex(/[A-Z]/).regex(/[0-9]|[^\p{L}\p{N}]/u);
export const register=async(req,res,next)=>{try{const d=z.object({email,password,firstName:name,lastName:name,phone,address:z.string().trim().min(1).max(150),acceptTerms:z.literal(true)}).parse(req.body);res.status(201).json(await service.register(d));}catch(e){next(e)}};
export const verify=async(req,res,next)=>{try{res.json(await service.verify(req.body.token))}catch(e){next(e)}};
export const login=async(req,res,next)=>{try{const d=z.object({email,password:z.string().min(1)}).parse(req.body);const x=await service.login(d.email,d.password);res.cookie("vp_token",x.token,{httpOnly:true,sameSite:"lax",secure:process.env.NODE_ENV==="production",maxAge:7200000});res.json({user:x.user})}catch(e){next(e)}};
export const logout=(_req,res)=>{res.clearCookie("vp_token");res.json({ok:true})};
export const me=async(req,res,next)=>{try{res.json({user:await service.profile(req.user.sub)})}catch(e){next(e)}};
export const update=async(req,res,next)=>{try{const d=z.object({firstName:name,lastName:name,phone,address:z.string().trim().min(1).max(150)}).parse(req.body);res.json({user:await service.update(req.user.sub,d)})}catch(e){next(e)}};
