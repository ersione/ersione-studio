export const CLOCK_DAY_SECONDS=300;
export const wrapHour=h=>((h%24)+24)%24;
export const smooth=(lo,hi,at)=>{const t=Math.max(0,Math.min(1,(at-lo)/(hi-lo)));return t*t*(3-2*t);};
export function advanceSkyClock(hour,seconds,{source,playing},now){
  return !playing?hour:source==='local'?wrapHour(now):wrapHour(hour+seconds*24/CLOCK_DAY_SECONDS);
}
export function celestial(hour){
  const a=(wrapHour(hour)-6)*Math.PI/12;
  const elevation=Math.sin(a), path=Math.cos(a), moonElevation=-elevation;
  const day=smooth(-.44,.42,elevation),twilight=(1-smooth(.04,.64,Math.abs(elevation)));
  // The view is intentionally wide and low: the two paths stay above the
  // islands in the forward walking view, and share directions with the lights.
  const sun=[-54*path,7+28*elevation,-87];
  const moon=[53*path,8+25*moonElevation,-90];
  return {sun,moon,day,twilight,
    sunGlow:smooth(-.14,.08,elevation),
    moonGlow:smooth(-.15,.17,moonElevation),
    stars:1-smooth(-.48,-.05,elevation),
    sunLight:smooth(-.13,.34,elevation)*2.13,
    moonLight:smooth(-.1,.40,moonElevation)*.91};
}
