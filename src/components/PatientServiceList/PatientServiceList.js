import React,  {useState, useEffect} from 'react'
import { connect } from "react-redux";
import { useHistory } from "react-router-dom";
import { useTranslation } from "react-i18next";
import ApiServices from "../../api/api";
import ServicesList from '../Services/ServicesList';
import Loader from '../loaders/loader';
import BottomSheet from "../Services/BottomSheet"

import { getLsData } from '../../service/lsencryption';
import { logError } from '../../helpers/auth';

const PatientServiceList = (props) => {
  const [t] = useTranslation();
  var history = useHistory(); 
  var compcolor = getLsData('componentbgcolor')
  const [loading, setloading] = useState(false)
  const [servicelist, setservicelist] = useState([])
  const[openbottom,openBottomSheets]=useState(false)
  const [preview,setPreview]=useState(false)
  const [bottomSheetObj,setObj]=useState(null)
  const [tabList,setTablist]=useState([])
  useEffect(() => {
    getServicedDetails()
    //getTablist()
  }, [])

  const getServicedDetails = () => {
    setloading(true)
    var param = {
      communityId: props.communityuid,
      languageId: Number(props.langId),
      userId: getLsData('obj').userId
    };
    console.log(param)
    ApiServices.getServiceByCommunityId(param).then((res) => {
      try{
        if (res && res.data && res.data.data && res.data.data.length > 0) {
          Object.entries(res.data.data).forEach(entry => {
            var nonAIService = res.data.data.filter(s => s.isAIspecific != true)
            console.log("nonAIService", nonAIService)

            setservicelist(nonAIService);
            setloading(false)
          })
        }
      }catch(err){
        console.log("err::", err)
        var errorObj = {
          component: 'PatienceServiceList',
          method: 'getServicedDetails',
          error: err
        }
        logError(errorObj);
      }
    });
  }

  // function getTablist() {
  //   var menuList = getLsData("menuList");
  //   var tab = menuList.filter(obj => obj.path == 'services');
  //   if (tab.length > 0) {
  //     console.log(tab[0].childs)
  //     getTablist(tab[0].childs.filter(obj => obj.isactive && obj.visible))
         
      
  //   }
  // }

  function openBottomSheet(serviceObj, preview) {
    console.log(serviceObj)
    openBottomSheets(true)
    setPreview(preview)
    setObj(serviceObj)  
  }

  function onDismiss() {
    openBottomSheets(false)
  }

  return (
    <>
      {loading ?
        <Loader isLoading={loading} />
        :
        <div className={servicelist && servicelist.length > 1 ? "forumlistdivholder servicesList white_bg newgetinvolvedpage" : "forumlistdivholder servicesList"}>
          <div className='getstartedholder'>
            {servicelist && servicelist.length > 0 ? (
              servicelist.map((serviceObj) => {
                return <ServicesList serviceObj={serviceObj} languageId={props.langId} openBottomSheet={(i) => openBottomSheet(i, false)}/>;
              })
            ) : (<Loader isLoading={loading} />)
            }
          </div>
        </div>
      }
      {
          openbottom && 
          <BottomSheet
            open={openbottom}
            preview={preview}
            onDismiss={() => onDismiss()}
            //tablist={tabList}
            serviceObj={bottomSheetObj}
            //handleChangeIndex={(i) => this.handleChangeIndex(i)}
          >

          </BottomSheet>
        }
      </>
    
    
  )
}

const mapStateToProps = (state) => {
  let { storeState } = state;
  return {
    templateID: getLsData('templateID') != null ? getLsData('templateID') : storeState.templateID,
    communityuid: storeState.communityId,
    langId: storeState.langId,
    activeTabObj: storeState.activeTabObj,
    componentbgcolor: storeState.componentbgcolor
  };
};

export default connect(mapStateToProps, {})(PatientServiceList);
