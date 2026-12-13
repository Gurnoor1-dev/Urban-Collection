import { eq,sql } from 'drizzle-orm';
import { db } from '@/db';
import { orders,orderItems,productVariants,orderEvents,adminAuditLogs } from '@/db/schema';

export async function cancelPendingOrder(orderId:string,actorUserId:string,note:string){
  return db.transaction(async tx=>{
    const [order]=await tx.select().from(orders).where(eq(orders.id,orderId)).for('update');
    if(!order)throw new Error('ORDER_NOT_FOUND');
    if(order.status==='cancelled')return order;
    if(order.status!=='pending_payment'||order.paymentStatus!=='pending')throw new Error('ORDER_CANNOT_BE_CANCELLED');
    const items=await tx.select().from(orderItems).where(eq(orderItems.orderId,orderId));
    for(const item of items)await tx.update(productVariants).set({stockCount:sql`${productVariants.stockCount}+${item.quantity}`,updatedAt:new Date()}).where(eq(productVariants.id,item.variantId));
    const [updated]=await tx.update(orders).set({status:'cancelled',paymentStatus:'failed',adminNote:note||order.adminNote,updatedAt:new Date()}).where(eq(orders.id,orderId)).returning();
    await tx.insert(orderEvents).values({orderId,actorUserId,fromStatus:order.status,toStatus:'cancelled',note:note||'Cancelled by an administrator; inventory released.'});
    await tx.insert(adminAuditLogs).values({actorUserId,action:'order.cancelled',entityType:'order',entityId:orderId,metadata:{inventoryReleased:true}});
    return updated;
  });
}

export async function markOrderRefunded(orderId:string,actorUserId:string|null,note:string){
  return db.transaction(async tx=>{
    const [order]=await tx.select().from(orders).where(eq(orders.id,orderId)).for('update');
    if(!order||order.paymentStatus==='refunded')return false;
    if(!['cancelled','shipped','delivered'].includes(order.status)){
      const items=await tx.select().from(orderItems).where(eq(orderItems.orderId,orderId));
      for(const item of items)await tx.update(productVariants).set({stockCount:sql`${productVariants.stockCount}+${item.quantity}`,updatedAt:new Date()}).where(eq(productVariants.id,item.variantId));
    }
    await tx.update(orders).set({status:'refunded',paymentStatus:'refunded',updatedAt:new Date()}).where(eq(orders.id,orderId));
    await tx.insert(orderEvents).values({orderId,actorUserId,fromStatus:order.status,toStatus:'refunded',note});
    if(actorUserId)await tx.insert(adminAuditLogs).values({actorUserId,action:'order.refunded',entityType:'order',entityId:orderId,metadata:{inventoryRestocked:!['cancelled','shipped','delivered'].includes(order.status)}});
    return true;
  });
}
