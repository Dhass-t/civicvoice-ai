import type {NextApiRequest,NextApiResponse} from "next";
import {publicRecord} from "../../../src/lib/places";

export default function handler(req:NextApiRequest,res:NextApiResponse){
  if(req.method!=="GET") return res.status(405).end();
  const id=req.query.id;
  const row=typeof id==="string" && /^[a-z]{1,32}$/.test(id) && publicRecord(id);
  if(!row) return res.status(404).end();
  res.setHeader("Cache-Control","public, max-age=600, s-maxage=86400");
  return res.json(row);
}
