import React, { Component } from "react";
import {WhatsappBotUrl} from "../../api/service";
import imgUrl from "../../assets/images/imageUrl";
import Fab from '@material-ui/core/Fab';
import Services from "../../api/api";
import { getLsData } from "../../service/lsencryption";

function WhatsappFunComp() {

  function handlewhatsappclick(e){
    console.log("whatsapp icon clicked")
    e.stopPropagation();

    // isWhatsAppBotEnabledApi()
    if (window.cordova && getLsData('whatsAppBotUrls')) {
      console.log("whatsapp dynamic")
      window.open(getLsData('whatsAppBotUrls'), '_system');
    }else if(window.cordova && WhatsappBotUrl){
      console.log("whatsapp static")
      window.open(WhatsappBotUrl, '_system');
    }

    let usageData = {
      'userId': getLsData("obj").userId,
      'module': 'WhatsApp',
      'submodule': '',
      'communityId': getLsData('CommunityId')
    }
    console.log('usageData WhatsApp',usageData);
    if (navigator.onLine) {
      Services.saveUsageData(usageData).then((data) => {
        try {
          console.log("UsageData WhatsApp res", data);
        } catch (err) {
          console.log("err::", err)
        }
      });
    }

  }
  if(getLsData('isWhatsAppBotEnabled')){
    return (
      <div>
        <Fab color="" aria-label="add" className="whatsappfabbtn">
          <img className="stoptblogoimg" onClick={(e) => handlewhatsappclick(e)} src={imgUrl.whatsappicon} />
        </Fab>
      </div>
    )
  }else{
    return ''
  }
  
}

export default WhatsappFunComp