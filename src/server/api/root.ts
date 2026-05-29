import { createTRPCRouter } from "@/server/api/trpc";
import { clientsRouter } from "./routers/clients";
import { deliveriesRouter } from "./routers/deliveries";
import { invoicesRouter } from "./routers/invoices";
import { listingsRouter } from "./routers/listings";
import { ordersRouter } from "./routers/orders";
import { projectsRouter } from "./routers/projects";
import { tasksRouter } from "./routers/tasks";
import { timeRouter } from "./routers/time";

/**
 * Root router for tRPC - Marketplace
 */
export const appRouter = createTRPCRouter({
  listings: listingsRouter,
  orders: ordersRouter,
  clients: clientsRouter,
  projects: projectsRouter,
  tasks: tasksRouter,
  deliveries: deliveriesRouter,
  invoices: invoicesRouter,
  time: timeRouter,
});

export type AppRouter = typeof appRouter;
