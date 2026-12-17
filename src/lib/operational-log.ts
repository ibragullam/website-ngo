const counters=globalThis as typeof globalThis & {failureTimes?:string[]};
export const recentFailures=()=>[...(counters.failureTimes??[])];
// Callers pass fixed event names. Never serialize request data or provider errors.
export function logFailure(event: string, cause: unknown) {
  const category = cause instanceof TypeError ? "type" :
    cause instanceof RangeError ? "range" : "operation";
  counters.failureTimes=[...recentFailures().slice(-49),new Date().toISOString()];
  console.error(JSON.stringify({level:"error",event,category,time:new Date().toISOString()}));
}
