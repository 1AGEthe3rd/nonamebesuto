// Disconnected integration boundary. No client authority or network calls.
export const ECONOMY_SERVICES=Object.freeze({identity:'https://1age.page',work:'https://1age.work',quest:'https://1age.quest',cash:'https://1age.cash'});
export function integrationStatus(){return {mode:'disabled',connected:false,services:Object.keys(ECONOMY_SERVICES).map(id=>({id,status:'not-connected'})),canSubmit:false,canApprove:false,canSettle:false};}
export class DisabledEconomyGateway{
 async identity(){return {ok:false,code:'INTEGRATION_DISABLED'};}
 async submit(){return {ok:false,code:'INTEGRATION_DISABLED'};}
 async approve(){return {ok:false,code:'INTEGRATION_DISABLED'};}
 async settle(){return {ok:false,code:'INTEGRATION_DISABLED'};}
}
