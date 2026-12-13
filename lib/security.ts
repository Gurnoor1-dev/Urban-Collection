import { randomBytes } from 'node:crypto';
export function isSameOrigin(origin:string|null,host:string|null){if(!origin)return true;if(!host)return false;try{return new URL(origin).host===host;}catch{return false;}}
export function createOrderNumber(now=Date.now()){return `UC-${now.toString(36).toUpperCase()}-${randomBytes(4).toString('hex').toUpperCase()}`;}
