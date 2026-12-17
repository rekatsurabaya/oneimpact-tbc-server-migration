import React, { Component} from 'react';
import { withTranslation, Trans } from "react-i18next";
import * as _ from "lodash";
import { connect } from "react-redux";
import { withRouter} from "react-router-dom";
import Grid from "@material-ui/core/Grid";
import { gaLogEvent, gaLogScreen } from "../../helpers/analytics";
import { getLsData, setLsData } from '../../service/lsencryption';
import api from '../../api/api';
import Card from "@material-ui/core/Card";
import CardContent from "@material-ui/core/CardContent";
import moment from 'moment';
import Loader from '../loaders/loader';
import Services from "../../api/api";
import { logError } from '../../helpers/auth';
import Button from "@material-ui/core/Button";
var loadMoreLimit= 50
var limitFrom= 0;
var limitTo= 50;

class Inbox extends Component {

  constructor(props) {
    super(props);
    this.state = {
      isLoading: true,
      currentslide: 'allServics',
      allServiceList: [],
      ValidatedServiceList: [],
      DeclinedServiceList: [],
      ResolvedServiceList: [],
      finalServiceList: [],
      OpenServiceList: 0,
      ValidatedServicecount: 0,
      DeclineServicecount: 0,
      ResolvedServicecount: 0,
      loadMoreLimit: 50,
      showloadmore: true,
      limitFrom: 0,
      limitTo: 50
    }

  }
  componentDidMount() {
    console.log("componentDidMount")
    gaLogEvent("Inbox", '', '');
    gaLogScreen("Inbox");
    loadMoreLimit= 50
    limitFrom= 0;
    limitTo= 50;
    let usageData = {
      'userId': getLsData("obj").userId,
      'module': 'Inbox',
      'communityId': getLsData("CommunityId")
    }
    if(navigator.onLine){
      Services.saveUsageData(usageData).then((data) => {
        try{
          console.log("UsageData",data);
        }catch(err){
          console.log("err::", err)
          var errorObj = {
            component: 'inbox',
            method: 'componentDidMount',
            error: err
          }
          logError(errorObj);
        }
      });
    }
    if (navigator.onLine) {
      this.loadOpenInbox();
      // this.loadValidatedInbox();
      // this.loadResolvedInbox();
      // this.loadDeclinedInbox();
    }
  }
  loadMore(){
    console.log("this.state.currentslide", this.state.currentslide )
    if(this.state.currentslide == "allServics"){
      this.loadOpenInbox();
    }
    if(this.state.currentslide == "ValidatedServices"){
      this.loadValidatedInbox();
    }
    if(this.state.currentslide == "ResolvedServices"){
      this.loadResolvedInbox();
    }
    if(this.state.currentslide == "DeclinedServices"){
      this.loadDeclinedInbox();
    }
  }

  loadOpenInbox(){
    console.log("load open inbox");
    this.setState({isLoading: true});
    var param = {
      communityId: this.props.communityuid,
      selectedLanguage: getLsData('langId'),
      communityService: false,
      loadAllData: false,
      caseStatus: 'Open',
      limitDataFlag: true,
      limitFrom: limitFrom,
      limitTo: limitTo,
      caseStatusList: [
        "Open",
        "Validated",
        "Declined",
        "Resolved",
        "Confirmed",
        "NotConfirmed",
        "Unable to resolve",
        "Deactivate",
        "Suspected TB case"
      ],
      roleId: getLsData('obj').roleId,
      "isDefaultFilters":true,
      "dashboardV2":true
    }
    console.log("loadOpenInbox param", param);
    api.getCaseListForInboxWithGlobalFilters(param).then((res) => {
      console.log("getCaseListForInboxWithGlobalFilters res", res);
      let oServiceData = res.data.data.serviceCaseList;
      let caseCount = res.data.data.caseStatusCount;
      let serviceKeys = Object.keys(oServiceData);
      console.log("openserviceKeys", serviceKeys)
      let serviceList = [];
      let combinedArray = []
      serviceKeys.forEach((element,index) => {
        serviceList.push(oServiceData[element]['Open']);
        serviceList[index][0].status = 'Open';
        combinedArray.push(...serviceList[index]);
      });
      console.log("openserviceList", serviceList);

      combinedArray = combinedArray.sort((b, a) => new moment(a.createdDate).unix() - new moment(b.createdDate).unix());
      let sortedDates = combinedArray.sort(function(a, b){
        a.status = b.status = 'Open';
        return moment(b.createdDate).format('X')-moment(a.createdDate).format('X')
      });
      console.log("sortedDates", sortedDates)
      console.log("combinedArray", combinedArray);

      limitFrom= limitFrom + combinedArray.length
      limitTo= limitTo + loadMoreLimit
      if(!combinedArray.length){
        this.setState({
          showloadmore : false
        })
      }

      this.setState({
        isLoading: false,
        OpenServiceList: res.data.data.caseStatusCount.Open,
        ValidatedServicecount: res.data.data.caseStatusCount.Validated,
        DeclineServicecount: res.data.data.caseStatusCount.Declined,
        ResolvedServicecount: res.data.data.caseStatusCount.Resolved,
        allServiceList: combinedArray,
        finalServiceList: [...this.state.finalServiceList, ...combinedArray],
        currentslide: 'allServics' 
      })
      console.log("this.state.finalServiceList", this.state.finalServiceList)
    }).catch((err) => {
      console.log("err", err);
    });
  }
  loadValidatedInbox(){
    console.log("load validated inbox")
    this.setState({isLoading: true});
    var param = {
      communityId: this.props.communityuid,
      selectedLanguage: getLsData('langId'),
      communityService: false,
      loadAllData: false,
      caseStatus: 'Validated',
      limitDataFlag: true,
      limitFrom: limitFrom,
      limitTo: limitTo,
      caseStatusList: [
        "Open",
        "Validated",
        "Declined",
        "Resolved",
        "Confirmed",
        "NotConfirmed",
        "Unable to resolve",
        "Deactivate",
        "Suspected TB case"
      ],
      roleId: getLsData('obj').roleId,
      isDefaultFilters: true,
      "dashboardV2":true
    }
    console.log("loadvalidatedInbox param ", param)
    api.getCaseListForInboxWithGlobalFilters(param).then((res) => {
      console.log("getCaseListForInboxWithGlobalFilters res", res);
      let oServiceData = res.data.data.serviceCaseList;
      let caseCount = res.data.data.caseStatusCount;
      let serviceKeys = Object.keys(oServiceData);
      console.log("validatedserviceKeys", serviceKeys)
      let serviceList = [];
      let combinedArray = []
      serviceKeys.forEach((element,index) => {
        serviceList.push(oServiceData[element]['Validated']);
        serviceList[index][0].status = 'Validated';
        combinedArray.push(...serviceList[index]);
      });
      console.log("validatedserviceList", serviceList);

      if(combinedArray.length == 1){
        combinedArray[0].status = 'Validated';
      }
      // combinedArray = combinedArray.sort((b, a) => new moment(a.createdDate).unix() - new moment(b.createdDate).unix());
      combinedArray = combinedArray.sort(function(a, b){
        a.status = b.status = 'Validated';
        return moment(b.createdDate).format('X')-moment(a.createdDate).format('X')
      });
      console.log("combinedArray", combinedArray)

      limitFrom= limitFrom + combinedArray.length;
      limitTo= limitTo + loadMoreLimit;
      if(!combinedArray.length){
        this.setState({
          showloadmore : false
        })
      }

      this.setState({
        isLoading: false,
        OpenServiceList: res.data.data.caseStatusCount.Open,
        ValidatedServicecount: res.data.data.caseStatusCount.Validated,
        DeclineServicecount: res.data.data.caseStatusCount.Declined,
        ResolvedServicecount: res.data.data.caseStatusCount.Resolved,
        ValidatedServiceList: combinedArray,
      })
      this.setState({
        finalServiceList: [...this.state.finalServiceList, ...this.state.ValidatedServiceList],
        currentslide: 'ValidatedServices'
      })
    }).catch((err) => {
      console.log("err", err);
    });
  }
  loadResolvedInbox(){
    console.log("load resolved inbox");
    this.setState({isLoading: true});
    var param = {
      communityId: this.props.communityuid,
      selectedLanguage: getLsData('langId'),
      communityService: false,
      loadAllData: false,
      caseStatus: 'Resolved',
      limitDataFlag: true,
      limitFrom: limitFrom,
      limitTo: limitTo,
      caseStatusList: [
        "Open",
        "Validated",
        "Declined",
        "Resolved",
        "Confirmed",
        "NotConfirmed",
        "Unable to resolve",
        "Deactivate",
        "Suspected TB case"
      ],
      roleId: getLsData('obj').roleId,
      isDefaultFilters: true,
      "dashboardV2":true
    }
    api.getCaseListForInboxWithGlobalFilters(param).then((res) => {
      console.log("getCaseListForInboxWithGlobalFilters res", res);
      let oServiceData = res.data.data.serviceCaseList;
      let caseCount = res.data.data.caseStatusCount;
      let serviceKeys = Object.keys(oServiceData);
      console.log("resolvedserviceKeys", serviceKeys)
      let serviceList = [];
      let combinedArray = []
      serviceKeys.forEach((element,index) => {
        serviceList.push(oServiceData[element]['Resolved']);
        combinedArray.push(...serviceList[index]);
      });
      console.log("resolvedserviceList", serviceList);

      if(combinedArray.length == 1){
        combinedArray[0].status = 'Resolved';
      }
      // combinedArray = combinedArray.sort((b, a) => new moment(a.createdDate).unix() - new moment(b.createdDate).unix());
      combinedArray = combinedArray.sort(function(a, b){
        a.status = b.status = 'Resolved';
        return moment(b.createdDate).format('X')-moment(a.createdDate).format('X')
      });
      // console.log("sortedDates", sortedDates)
      console.log("combinedArray", combinedArray)

      limitFrom= limitFrom + combinedArray.length;
      limitTo= limitTo + loadMoreLimit;
      if(!combinedArray.length){
        this.setState({
          showloadmore : false
        })
      }

      this.setState({
        isLoading: false,
        OpenServiceList: res.data.data.caseStatusCount.Open,
        ValidatedServicecount: res.data.data.caseStatusCount.Validated,
        DeclineServicecount: res.data.data.caseStatusCount.Declined,
        ResolvedServicecount: res.data.data.caseStatusCount.Resolved,
        ResolvedServiceList: combinedArray,
      })
      this.setState({
        finalServiceList: [...this.state.finalServiceList, ...this.state.ResolvedServiceList],
        currentslide: 'ResolvedServices'
      })
    }).catch((err) => {
      console.log("err", err);
    });
  }
  loadDeclinedInbox(){
    console.log("load declined inbox");
    this.setState({isLoading: true});
    var param = {
      communityId: this.props.communityuid,
      selectedLanguage: getLsData('langId'),
      communityService: false,
      loadAllData: false,
      caseStatus: 'Declined',
      limitDataFlag: true,
      limitFrom: limitFrom,
      limitTo: limitTo,
      caseStatusList: [
        "Open",
        "Validated",
        "Declined",
        "Resolved",
        "Confirmed",
        "NotConfirmed",
        "Unable to resolve",
        "Deactivate",
        "Suspected TB case"
      ],
      roleId: getLsData('obj').roleId,
      isDefaultFilters: true,
      "dashboardV2":true
    }
    api.getCaseListForInboxWithGlobalFilters(param).then((res) => {
      console.log("getCaseListForInboxWithGlobalFilters res", res);
      let oServiceData = res.data.data.serviceCaseList;
      let caseCount = res.data.data.caseStatusCount;
      let serviceKeys = Object.keys(oServiceData);
      console.log("declinedserviceKeys", serviceKeys)
      let serviceList = [];
      let combinedArray = []
      serviceKeys.forEach((element,index) => {
        serviceList.push(oServiceData[element]['Declined']);
        combinedArray.push(...serviceList[index]);
      });
      console.log("declinedserviceList", serviceList);

      if(combinedArray.length == 1){
        combinedArray[0].status = 'Declined';
      }
      // combinedArray = combinedArray.sort((b, a) => new moment(a.createdDate).unix() - new moment(b.createdDate).unix());
      combinedArray = combinedArray.sort(function(a, b){
        a.status = b.status = 'Declined';
        return moment(b.createdDate).format('X')-moment(a.createdDate).format('X')
      });
      // console.log("sortedDates", sortedDates)
      console.log("combinedArray", combinedArray)

      limitFrom= limitFrom + combinedArray.length;
      limitTo= limitTo + loadMoreLimit;
      if(!combinedArray.length){
        this.setState({
          showloadmore : false
        })
      }

      this.setState({
        isLoading: false,
        OpenServiceList: res.data.data.caseStatusCount.Open,
        ValidatedServicecount: res.data.data.caseStatusCount.Validated,
        DeclineServicecount: res.data.data.caseStatusCount.Declined,
        ResolvedServicecount: res.data.data.caseStatusCount.Resolved,
        DeclinedServiceList: combinedArray,
      })
      this.setState({
        finalServiceList: [...this.state.finalServiceList, ...this.state.DeclinedServiceList],
        currentslide: 'DeclinedServices'
      })
    }).catch((err) => {
      console.log("err", err);
    });
  }

  allServics(element){
    console.log("allServics");
    limitFrom= 0;
    limitTo= 50;
    this.setState({
      finalServiceList: [],
      showloadmore: true
    })
    this.loadOpenInbox();
    // this.setState({
    //   finalServiceList: this.state.allServiceList,
    // })
  }
  ValidatedServices(element){
    console.log("ValidatedServices");
    limitFrom= 0;
    limitTo= 50;
    this.setState({
      finalServiceList: [],
      showloadmore: true
    })

    this.loadValidatedInbox();
    // this.setState({
    //   finalServiceList: this.state.ValidatedServiceList,
    //   currentslide: 'ValidatedServices'
    // })
  }
  ResolvedServices(element){
    console.log("ResolvedServices");
    limitFrom= 0;
    limitTo= 50;
    this.setState({
      finalServiceList: [],
      showloadmore: true
    })
    this.loadResolvedInbox();
    // this.setState({
    //   finalServiceList: this.state.ResolvedServiceList,
    //   currentslide: 'ResolvedServices'
    // })
  }
  DeclinedServices(element){
    console.log("DeclinedServices");
    limitFrom= 0;
    limitTo= 50;
    this.setState({
      finalServiceList: [],
      showloadmore: true
    })
    this.loadDeclinedInbox();
    // this.setState({
    //   finalServiceList: this.state.DeclinedServiceList,
    //   currentslide: 'DeclinedServices'
    // })
  }
  goToInboxItem(element){
    try{
      console.log("element", element);
      var inboxitem = {
        id: element.userId,
        caseId: element.caseId,
        languageId: element.languageId, 
        userName: element.userName, 
        date: element.createdDate, 
        channel: element.channel, 
        address: element.coordinates,
        fcmId: element.fcmId 
      }
      setLsData('visitedCasId', inboxitem);
      this.props.history.push({
        pathname: "/layout/inboxItem",
        state: { 
          id: element.userId,
          caseId: element.caseId,
          languageId: element.languageId, 
          userName: element.userName, 
          date: element.createdDate, 
          channel: element.channel, 
          address: element.coordinates,
          currentslide: this.state.currentslide
        },
      });
      setLsData('inboxCurrentslide', this.state.currentslide);
    }catch(err){
      console.log("err::", err);
    }
  }
  renderSwitch(element) {
    switch(element.status) {
      case 'Validated':
        return 'inboxcard bluebar'
      case 'Resolved':
        return 'inboxcard greenbar'
      case 'Declined':
        return 'inboxcard redbar'
      default:
        return 'inboxcard greybar'
    }
  }

  renderItem(element){
    let elementClass = this.renderSwitch(element);
    return (
      <>
        <Card className={elementClass}>
          <CardContent className="pt-0px pb-0px" onClick={() => this.goToInboxItem(element)}>
            <Grid
              container
              spacing={3}
              className="gridcontainer"
            >
              <Grid item xs={12} className="text-left">
                <p className='case-header'>
                  <span>
                    User id: <span className='case-label'>{element.userId}</span>
                  </span>
                  <span>
                    Case id: <span className='case-label'>{element.caseId}</span>
                  </span>
                  {/* <span className='case-date'>{moment(element.createdDate).format('DD/MM/YYYY h:mm a')}</span> */}
                </p>
                <p className="">
                  Barrier Name: <span className='hospitalinfo'>{element.serviceName}</span>
                  {/* <span className={element.status == 'open' ? 'open casetag' : 'resolved casetag'}>{element.status}</span> */}
                  {/* {element.userId} */}
                </p>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </>
    )
  }



  render() {
    const { t } = this.props;
    const { templateID } = this.props;
    var list = [];

    return (
      <div className="inbox-page">
        <Loader isLoading={this.state.isLoading} />
        {
          templateID == 1 && (
            <div className="backgroundivholder">
              <div className="bgdiv1">
                <div class="welcometopcurve">
                  <svg data-name="Layer 1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 120" preserveAspectRatio="none">
                    <path d="M600,112.77C268.63,112.77,0,65.52,0,7.23V120H1200V7.23C1200,65.52,931.37,112.77,600,112.77Z" class="shape-fill"></path>
                  </svg>
                </div>
              </div>
              <div className="bgdiv2"></div>
            </div>
          )
        }
        <div className="gridcontainer">
          <div className='case-list-count-wrap'>
            <div className='case-list-count'>
              <span onClick={() => this.allServics()}>{this.state.OpenServiceList}</span>
              <span onClick={() => this.ValidatedServices()} className='blue'>{this.state.ValidatedServicecount}</span>
              <span onClick={() => this.ResolvedServices()} className='green'>{this.state.ResolvedServicecount}</span>
              <span onClick={() => this.DeclinedServices()} className='red'>{this.state.DeclineServicecount}</span>
            </div>
            <div className='case-list-labels'>
              <span onClick={() => this.allServics()}>{t('Open')}</span>
              <span className="blue-bg" onClick={() => this.ValidatedServices()}>{t('Validated')}</span>
              <span className="green-bg" onClick={() => this.ResolvedServices()}>{t('Resolved')}</span>
              <span className="red-bg" onClick={() => this.DeclinedServices()}>{t('Declined')}</span>
            </div>
          </div>
        {
          this.state.finalServiceList.map((Obj) => {
            return <>{this.renderItem(Obj)}</>;
          })
        }
        {
            (this.state.showloadmore ? (
              <div className="text-center">
                <Button
                  type="submit"
                  variant="contained"
                  className="loadmore"
                  onClick={() => this.loadMore()}
                  disableElevation
                >
                  {t('Load more')}
                </Button>
              </div>
              ) : ('')
            )
          }
        </div>
      </div>
    )
  }
}

const mapStateToProps = (state) => {
  let { storeState } = state;
  return {
    templateID: getLsData('templateID') != null ? getLsData('templateID') : storeState.templateID,
    communityuid: storeState.communityId,
    langId: storeState.langId,
  };
};

const transInbox = withTranslation()(Inbox);
const routeInbox = withRouter(transInbox);
export default connect(mapStateToProps, {})(routeInbox);