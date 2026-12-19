export function createAirlineManager(){
  const levels={security:0,service:0,research:0,marketing:0};
  const baseCosts={security:700,service:900,research:1200,marketing:1000};
  const labels={security:"Безопасность",service:"Сервис",research:"Исследования",marketing:"Маркетинг"};
  function cost(type){return Math.round(baseCosts[type]*Math.pow(1.62,levels[type]));}
  function upgrade(type,money){
    const price=cost(type);
    if(money<price)return {ok:false,money,price,missing:price-money};
    levels[type]++;
    return {ok:true,money:money-price,price,level:levels[type]};
  }
  function incomeMultiplier(){return 1+levels.research*.16+levels.service*.08+levels.marketing*.1;}
  function passengerMultiplier(){return 1+levels.marketing*.14+levels.service*.05;}
  function capacity(){return 100+levels.security*35+levels.service*25;}
  function satisfaction(passengers){
    const overload=Math.max(0,passengers-capacity());
    return Math.max(25,Math.min(100,68+levels.security*5+levels.service*8+levels.marketing*2-overload*.18));
  }
  function summary(passengers){
    return {security:levels.security,service:levels.service,research:levels.research,marketing:levels.marketing,
      income:incomeMultiplier(),capacity:capacity(),satisfaction:Math.round(satisfaction(passengers))};
  }
  return {upgrade,cost,incomeMultiplier,passengerMultiplier,capacity,satisfaction,summary,labels};
}
