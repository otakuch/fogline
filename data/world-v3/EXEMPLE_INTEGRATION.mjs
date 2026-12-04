/* Extrait d’adaptation : appeler ces fonctions depuis les contrôleurs existants. */
import {resolveRoster,createWorld,addPause,removePause,publicBriefing,advanceSimulation,requestSupport,confirmSupportSpawn} from './fogline-world.mjs';

export function prepareMission(database,missionId,countryId){
  // Après le choix de mission puis de pays, sans créer de seconde session.
  return resolveRoster(database,{missionId,countryId});
}
export function initializePausedMission(database,missionId,countryId,seed){
  const world=createWorld(database,{missionId,countryId,seed});
  addPause(world,'briefing');
  // Le vrai moteur doit maintenant placer les unités, établir les routes et capteurs.
  return {world,briefing:publicBriefing(database,world)};
}
export function closeBriefing(world){removePause(world,'briefing');}
export function simulateFrame(database,world,simulationDeltaSeconds){
  // Delta de l’horloge de simulation existante ; jamais le temps mural d’une modale.
  advanceSimulation(database,world,simulationDeltaSeconds);
  return publicBriefing(database,world);
}
export function requestEscort(database,world,requestId){
  return requestSupport(database,world,{poolId:`${world.missionId}:${world.countryId}:escort`,requestId});
}
export function receiveValidatedArrival(database,world,requestId,validatedPlacement){
  // validatedPlacement vient du moteur : domaine, route, point d’entrée et séparation.
  return confirmSupportSpawn(database,world,{requestId,...validatedPlacement});
}
