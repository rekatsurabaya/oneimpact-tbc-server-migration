import React,  {useState, useEffect} from 'react'
import { connect } from "react-redux";
import { useHistory } from "react-router-dom";
import { useTranslation } from "react-i18next";
import ApiServices from "../../api/api";
import Loader from '../loaders/loader';
import ReportList from '../Services/ReportList';
import { db } from "../../service/firebase"
import Grid from "@material-ui/core/Grid";
import Listselect1 from '../Services/listselect1'
import BottomSheet from "../Services/BottomSheet"
import { getLsData } from '../../service/lsencryption';
import { logError } from '../../helpers/auth';

const PatientReportList = (props) => {
  const [t] = useTranslation();
  var history = useHistory(); 
  var compcolor = getLsData('componentbgcolor')
  const [loading, setloading] = useState(false)
  const [reportcategory, setreportcategory] = useState([])
  const [casereportlist, setcasereportlist] = useState([])
  const [reportcatname, setreportcatname] = useState('')
  const [fbreportList, setfbreportList] = useState([])
  const[openbottom,openBottomSheets]=useState(false)
  const [preview,setPreview]=useState(false)
  const [bottomSheetObj,setObj]=useState(null)
  useEffect(() => {
    getMasterCaseStatusList()
    getReportList()
  }, [])

  const getMasterCaseStatusList = () => {
    setloading(true)
    if (navigator.onLine) {
      var param = {};

      ApiServices.getMasterCaseStatusList(param).then((res) => {
        console.log(res)
        try{
          if (res.data.status == 200) {
            console.log('getMasterCaseStatusList>>', res) 
            var tempArr = []
            res.data.data.map(o => {
              if(o.isactive) {
                tempArr.push(o.status)
              }
            })
            setreportcategory(tempArr)
            // OffileDb.setData('serviceReportFilterList', res.data.data)
          }
          
        }catch(err){
          console.log("err::", err)
          var errorObj = {
            component: 'PatienceReportList',
            method: 'getMasterCaseStatusList',
            error: err
          }
          logError(errorObj);
        }
      });
    }
  }

  const getReportList = () => {
    setloading(true)
    if (navigator.onLine) {
      var param = {
        communityId: props.communityuid,
        languageId: props.langId,
        selectedLanguage: parseInt(props.langId),
        userId: getLsData("patientobj").id
      };
      
      ApiServices.getCaseListForService(param).then((res) => {
        console.log(res)
        try{
          if (res.data.status == 200) {
            setcasereportlist(res.data.data.caseList)
            setloading(false)
            // this.setState({ caseReportList: res.data.data.caseList, isLoading: false });
            // OffileDb.setData('serviceReportList', res.data.data.caseList)
            // var tempArr = []
            // Object.entries(res.data.data.caseList).forEach(entry => {
            //   const [key, value] = entry;
            //   if (!tempArr.includes(key)) {
            //     tempArr.push(key)
            //   }
            // })
            // this.setState({ reportcategory: tempArr })
          }
          
        }catch(err){
          console.log("err::", err)
          var errorObj = {
            component: 'PatienceReportList',
            method: 'getReportList',
            error: err
          }
          logError(errorObj);
        }
      });

      // get message counts from firebase
      var userId = getLsData('patientobj').id;
      let { communityuid, chatConfig, location } = { ...props };
      let alertroom = `${communityuid}/mobilealert/${userId}`;
      db.ref(alertroom).on("value", (snapshot) => {
        var tempArray = [];
        snapshot.forEach((snap) => {
          let chatNode = snap.val();
          tempArray.push(chatNode);
        })
        
        setfbreportList(tempArray)
      });

    } 
  }

  const onOptionChange = (val) => {
    setreportcatname(val)
  }

  const formatTime = (timestamp) => {
    const d = new Date(timestamp);
    // const time = `${d.getDate()}/${d.getMonth() + 1
    //   }/${d.getFullYear()} ${d.getHours()}:${d.getMinutes()}`;
    const time=d.getTime()
    console.log(d)
    return time;
  }

  const getReportListHtml = () => {
    let reportList = []
    Object.entries(casereportlist).forEach(entry => {
      const [key, value] = entry;
      if (reportcatname != '') {
        if (reportcatname == key) {
          value.map(caseobj => {
            console.log("case:",caseobj)
            let msgCounter = fbreportList.filter(msg => (msg.caseId == caseobj.caseId) && (msg.read == 0) )
            caseobj.msgCounter = msgCounter.length;
            reportList.push(<ReportList key={formatTime(caseobj.lastModifiedDate)} caseobj={caseobj} casetype={key} openBottomSheet={(i) => openBottomSheet(i, true)} updateCaseList={() => this.getReportList()} />)
          })
        }
      } else {
        value.map(caseobj => {
          console.log("case:",caseobj)
          let msgCounter = fbreportList.filter(msg => (msg.caseId == caseobj.caseId) && (msg.read == 0) )
          caseobj.msgCounter = msgCounter.length;
          reportList.push(<ReportList key={formatTime(caseobj.lastModifiedDate)}
            caseobj={caseobj} casetype={key} openBottomSheet={(i) => openBottomSheet(i, true)} updateCaseList={() => getReportList()} />)
        })
      }

    })

    reportList=reportList.sort((a,b)=>b.key-a.key)
    console.log('reportList>>>', reportList)
    return reportList
  }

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
    <Grid
      container
      spacing={3}
      className="gridcontainer case-report maplistcontainerdiv repostListContainer"
    >
      {
        reportcategory && reportcategory.length > 0 &&
        <Grid item xs={12} className="pb-0px pl-0px pr-0px">
          <Listselect1 options={reportcategory} onOptionChange={(value) => onOptionChange(value)}></Listselect1>
        </Grid>
      }
      {getReportListHtml().length == 0 ?
        <Loader isLoading={loading} />
        :
        getReportListHtml()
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
    </Grid>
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

export default connect(mapStateToProps, {})(PatientReportList);