import { readOptionalPreloadPolicy } from '../state/optional-preload-policy'
import './entry-card.css'
import flightPreviewUrl from './assets/entry/coast-preview.webp?url'
export {flightPreviewUrl}
export const loadFlightExperience = () => import('./FlightExperience')

import {availableFlightSpecies} from './species/profiles'
export const flightCapabilities=availableFlightSpecies('candidate')

export function prefetchFlightExperience(){
 if(document.hidden||readOptionalPreloadPolicy() !== 'all')return
 void loadFlightExperience().catch(()=>{})
}
