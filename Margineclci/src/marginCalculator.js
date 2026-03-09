export function calculateMargin(data) {
  const { premium, quantity, brokerage,instrument } = data;
  const turnover = premium * quantity;

    let temp=0;
    if(instrument==="NIFTY"){
        temp=Math.ceil(quantity/1755);

    }
    else if(instrument==="BANKNIFTY"){
        temp=Math.ceil(quantity/600);
    }
    else if(instrument==="FINNIFTY"){
        temp=Math.ceil(quantity/1200);

    }
    else{
        temp=Math.ceil(quantity/2760);
    }
  const stampDuty = turnover * 0.00003;
  const sebi = turnover * 0.000001;
  const ipf = turnover * 0.000005;
  const exchangeCharge = turnover * 0.0003503;


  const totalCharges =  stampDuty + sebi + ipf + exchangeCharge + brokerage*temp +  (stampDuty + sebi + ipf + exchangeCharge + brokerage*temp)*0.18;
  const marginWithoutTax = turnover;
  const marginWithTax = turnover + totalCharges+totalCharges;

  const resultData = {
    turnover: turnover,
    totalCharges: totalCharges,
    marginWithoutTax: turnover,
    marginWithTax: (turnover + totalCharges),
    brokerage:brokerage*temp
  };


  return {
    turnover,
    totalCharges,
    marginWithoutTax,
    marginWithTax,
    brokerage,
    temp
  };
}