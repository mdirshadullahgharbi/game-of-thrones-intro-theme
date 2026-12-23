// The seven scenes of the Famous Bihar film. crafts.js = what stands around a scene, scenes.js = the people and goods, people.js = sculpted people,
// fin.js = surfaces, art.js = painted boards and cloth. "live" is the part that moves: it gets the beats since the camera arrived.
import makeCrafts,{craftScene} from './crafts.js';
export default H=>Object.fromEntries(Object.entries(makeCrafts(H)).map(([k,f])=>[k,(B,L,ctx)=>({...f(B,L,ctx),live:U=>craftScene(k,U)})]));
