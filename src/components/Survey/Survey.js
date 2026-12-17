import React, { Component } from "react";
import { withTranslation} from "react-i18next";
import swal from "sweetalert";
import PropTypes from "prop-types";
import {
  withRouter
} from "react-router-dom";
import {
  withStyles,
  makeStyles,
  withTheme,
} from "@material-ui/core/styles";
import SwipeableViews from "react-swipeable-views";
import AppBar from "@material-ui/core/AppBar";
import Tabs from "@material-ui/core/Tabs";
import Tab from "@material-ui/core/Tab";
import Typography from "@material-ui/core/Typography";
import Box from "@material-ui/core/Box";
import Grid from "@material-ui/core/Grid";
import Loader from "../loaders/loader";
import { connect } from "react-redux";
import ApiServices from "../../api/api";
import SurveyList from "./SurveyList";
import ReportList from './ReportList';
import OffileDb from '../../config/pouchDB';
import SurveyForm from './SurveyForm';
import { gaLogEvent, gaLogScreen } from "../../helpers/analytics";
import BottomSheet from "./BottomSheet";
import WifiOffIcon from '@material-ui/icons/WifiOff';
import {setLsData, getLsData, removeLsData}  from "../../service/lsencryption";
import { logError } from "../../helpers/auth";

function TabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`full-width-tabpanel-${index}`}
      aria-labelledby={`full-width-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box p={3}>
          <Typography>{children}</Typography>
        </Box>
      )}
    </div>
  );
}

TabPanel.propTypes = {
  children: PropTypes.node,
  index: PropTypes.any.isRequired,
  value: PropTypes.any.isRequired,
};

function a11yProps(index) {
  return {
    id: `full-width-tab-${index}`,
    "aria-controls": `full-width-tabpanel-${index}`,
  };
}

const useStyles = makeStyles((theme) => ({
  root: {
    backgroundColor: theme.palette.background.paper,
  },
}));

class Survey extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isLoading: true,
      surveyList: [],
      value: 0,
      caseReportList: [],
      caseOfflineReportList: [],
      offileReportIndex: 0,
      tabList: [],
      openbottom: false,
      bottomSheetObj: null
    };
    this.handleChange = this.handleChange.bind(this);
    this.handleChangeIndex = this.handleChangeIndex.bind(this);
    this.syncOnlineData = this.syncOnlineData.bind(this);
    this.getReportList = this.getReportList.bind(this)
  }

  componentDidMount() {
    gaLogEvent("Survey", '', '');
    gaLogScreen("SurveyList");
    OffileDb.setDatabase()
    this.getTablist()
    this.loadOfflineData()
    this.checkActiveTab()
    this.getSurveyDetails();
    let usageData = {
      'userId': getLsData("obj").userId,
      'module': 'Survey',
      'communityId': this.props.communityuid
    }
    if(navigator.onLine){
      ApiServices.saveUsageData(usageData).then((data) => {
        try{
          console.log("UsageData",data);
        }catch(err){
          console.log("err::", err)
        }
      });
    }
  }

  getTablist() {
    var menuList = getLsData("menuList");
    var tab = menuList.filter(obj => obj.path == 'survey');
    if (tab && tab.length > 0) {
      this.setState({
        tabList: tab[0].childs.filter(obj => obj.isactive && obj.visible),
      });
    }
  }

  syncOnlineData(){
    this.componentDidMount();
  }

  checkActiveTab() {
    var activetab = JSON.parse(sessionStorage.getItem('activeTab'))
    if (activetab != null && activetab['survey'] != undefined) {
      this.setState({
        value: activetab['survey'],
      });
      if(activetab['survey'] == 1) {
        this.getReportList()
      }
    }
  }

  getReportList() {
    var that = this
    var  userId;
    if(getLsData('patientobj')){
      userId = getLsData('patientobj').id;
    }else{
      userId = getLsData('obj').userId;
    }
    if (navigator.onLine) {
      var param = {
        communityId: this.props.communityuid,
        languageId: parseInt(this.props.langId),
        userId: userId,
      };
      ApiServices.getCaseSetForSurveyByUserId(param,'slowinternet').then((res) => {
        try{
          console.log(this.state.surveyList, res.data)
          if (res.status == 200) {
            Object.entries(res.data.data).forEach(entry => {
              const [key, value] = entry;
              console.log(value)
              var sname = this.state.surveyList.filter(s => s.id == value.surveyId)
              console.log(sname)
              var name = ''
              if(sname && sname.length > 0) {
                name = sname[0].name
              }
              value['surveyName'] = name;
              value['formType'] = 'caseform';

            })

            res.data.data.sort(function (a, b) {
              return new Date(b.createdAt) - new Date(a.createdAt);
            });

            this.setState({
              caseReportList: res.data.data,
              isLoading: false
            });
            OffileDb.setData('surveyReportList', res.data.data)
          }
          that.loadSruveyOfflineReportList()
        }catch(err){
          console.log("err::", err)
          var errorObj = {
            component: 'Survey',
            method: 'getReportList',
            error: err
          }
          logError(errorObj);
        }
      });
    } else {
      this.loadOfflineReportData()
    }
    this.setState({
      isLoading: false
    });
  }

  getSurveyDetails() {
    let that = this;
    var param = {
      communityId: that.props.communityuid,
      languageId: parseInt(that.props.langId)
    };
    if(navigator.onLine){
      OffileDb.getData("surveyList").then(function (result) {
        console.log("surveyList result>>",result)
        if (!result.status && result.status != 404) {
          that.setState({ surveyList: result.data});
        }else{
          ApiServices.getSurveyByCommunityId(param,'slowinternet').then((res) => {
           //let newdata=res.data.data.filter(o=>o.id==25)
            //console.log("newdata",newdata)
            try{
              if (res && res.data && res.data.data && res.data.data.length > 0) {
                Object.entries(res.data.data).forEach(entry => {
                  const [key, value] = entry;
                  var nonAISurvey = res.data.data.filter(s => s.isAIspecific != true)
                  console.log("nonAISurvey", nonAISurvey)
                  that.setState({ surveyList: nonAISurvey});
                  OffileDb.setData('surveyList',nonAISurvey)
                })
              }
            }catch(err){
              console.log("err::", err)
              var errorObj = {
                component: 'Survey',
                method: 'getSurveyDetails',
                error: err
              }
              logError(errorObj);
            }
          });
        }
      });
    }else{
      that.loadOfflineSurveyList();
    }
  }

  loadOfflineSurveyList() {
    var that = this;
    OffileDb.getData("surveyList").then(function (result) {
      console.log("surveyList result>>",result)
      if (!result.status && result.status != 404) {
        that.setState({ surveyList: result.data});
      }
    });
  }

  handleChange(event, newValue) {
    this.setState({
      value: newValue,
      isLoading: true
    }, () => {
      this.getReportList();
    });
    sessionStorage.setItem('activeTab', JSON.stringify({ 'survey': newValue }))
  }

  handleChangeIndex(index) {
    console.log("ind",index)
    this.setState({
      value: index,
      isLoading: true
    }, () => {
      this.getReportList();
    });
    sessionStorage.setItem('activeTab', JSON.stringify({ 'survey': index }))
  }

  loadOfflineData() {
    var that = this
    OffileDb.getData('surveyList').then(function (result) {
      if (result.status && result.status == 404) {
        // that.getSurveyDetails()
      } else {
        that.setState({
          surveyList: result.data,
          isLoading: false
        });
      }
    });
  }

  loadOfflineReportData() {
    var that = this
    OffileDb.getData('surveyReportList').then(function (result) {
      if (result.status && result.status == 404) {
      } else {
        that.setState({
          caseReportList: result.data,
          isLoading: false
        });
      }
      that.loadSruveyOfflineReportList()
    });
  }

  loadSruveyOfflineReportList() {
    var that = this
    const { t } = this.props;
    var caseReportList = this.state.caseReportList
    OffileDb.getData('surveyOfflineReportList').then(function (result) {
      if (!result.status && result.status != 404) {
        if (result && result.data && result.data.length > 0) {
          caseReportList = [...caseReportList, ...result.data];
          that.setState({
            caseReportList: caseReportList,
            caseOfflineReportList: result.data,
            isLoading: false
          });
          console.log("surveys",caseReportList)
          if (navigator.onLine) {
            swal({
              text: t("Offline data detected. Do you want to sync your responses?"),
              icon: "warning",
              buttons: {
                confirm: {
                  text: t("Yes"),
                  value: true,
                  visible: true,
                  className: "",
                  closeModal: true
                },
                cancel: {
                  text: t("No"),
                  value: false,
                  visible: true,
                  className: "",
                  closeModal: true,
                }
              }
            }).then((val) => {
              console.log(val)
              if (val) {
                that.submitOfflineReport()
              }
            });
          }
        }
      }
    })
  }

  submitOfflineReport() {
    const { t } = this.props;
    if (this.state && this.state.caseOfflineReportList && this.state.offileReportIndex != this.state.caseOfflineReportList.length) {
      console.log("stateee",this.state ,this.state.offileReportIndex ,this.state.caseOfflineReportList ,this.state.offileReportIndex)
      this.submitReportToApiData(this.state.caseOfflineReportList[this.state.offileReportIndex])
    } else {
      swal({
        text: t("Data synced successfully"),
        icon: "success",
        button: t("Ok"),
      }).then((val) => {
        this.getReportList()
        OffileDb.removeData('surveyOfflineReportList')
      });
    }
  }

  submitReportToApiData(params) {
    var self = this;
    var num = this.state.offileReportIndex + 1;
    console.log("parmas",params)
    ApiServices.addCaseSetForSurveyUsingPOST(params).then((res) => {
      try{
        if (res.data.status == 200) {
          this.setState({ offileReportIndex: num })
          this.submitOfflineReport()
        }
      }catch(err){
        console.log("err::", err)
        var errorObj = {
          component: 'Survey',
          method: 'submitReportToApiData',
          error: err
        }
        logError(errorObj);
      }
    });
  }

  openBottomSheet(serviceObj, preview) {
    console.log(serviceObj)
    this.setState({
      openbottom: true,
      preview: preview,
      bottomSheetObj: serviceObj
    })
  }

  onDismiss() {
    this.setState({
      openbottom: false,
    })
  }


  render() {
    const { classes, theme } = this.props;
    const { t } = this.props;
    const { templateID } = this.props;
    var compcolor  =  getLsData('componentbgcolor')
    let colorStyles = templateID == 3 ? { background: compcolor} : {};
    let bgStyles = templateID == 3 ? { background: `url(${this.state.background})` } : {};

    let reportList = [];
    this.state.caseReportList.map(caseobj => {
      reportList.push(<ReportList openBottomSheet={(i) => this.openBottomSheet(i, true)} caseobj={caseobj} />)
    })


    if (this.state.isLoading) {
      reportList = <Loader isLoading={this.state.isLoading} />
    } else if (reportList && reportList.length == 0) {
      reportList = <Loader isLoading={this.state.isLoading} />
    }
    return (
      <div className="gkdivcontent getknowledgeable_page surveypage">
        {
          templateID == 1 && (
            <div className="backgroundivholder">
              <div className="bgdiv1">
                <div className="welcometopcurve">
                  <svg data-name="Layer 1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 120" preserveAspectRatio="none">
                    <path d="M600,112.77C268.63,112.77,0,65.52,0,7.23V120H1200V7.23C1200,65.52,931.37,112.77,600,112.77Z" class="shape-fill"></path>
                  </svg>
                </div>
              </div>
              <div className="bgdiv2"></div>
            </div>
          )
        }
       
          <AppBar className="tabheader" position="static" color="default" style={colorStyles}>
            <Tabs
              value={this.state.value}
              onChange={this.handleChange}
              indicatorColor="primary"
              textColor="primary"
              variant="fullWidth"
              aria-label="full width tabs example"
            >
              {
                this.state && this.state.tabList && this.state.tabList.length > 0 ? (
                  this.state.tabList.map((tabListObj, index) => {
                    return (<Tab label={t(tabListObj.label)} {...a11yProps(index)} />)
                  })
                ) : ('')
              }
              {/* <Tab label={t('Survey')} {...a11yProps(0)} />
            <Tab label={t('Summary')} {...a11yProps(1)} /> */}
            </Tabs>
          </AppBar>
          <SwipeableViews
            axis={theme.direction === "rtl" ? "x-reverse" : "x"}
            index={this.state.value}
            onChangeIndex={this.handleChangeIndex}
            className="infotabcontainer getaccesstabspage getinvolvedtabsmainholder"
          >

            {this.state && this.state.tabList && this.state.tabList.length > 0 &&
              this.state.tabList.map((tabListObj, index) => {
                return (
                  <TabPanel value={this.state.value} index={index} dir={theme.direction}>
                    {tabListObj.componentId == 33 || tabListObj.path == "survey" ?
                      (<div className={this.state && this.state.surveyList && this.state.surveyList.length > 1 ? "forumlistdivholder servicesList white_bg" : "forumlistdivholder servicesList surveydiv"}>
                        { this.state && this.state.surveyList && this.state.surveyList.length == 0 && navigator.onLine == false ? 
                              (
                                <div className="no-internet" onClick={this.syncOnlineData}>
                                  <div className="offline-icon"><WifiOffIcon /></div>
                                  <div className="offline-desc">{t("You are in offline mode")}</div>
                                </div>
                              ):(
                        this.state && this.state.surveyList && this.state.surveyList.length > 0 ? (
                          this.state && this.state.surveyList && this.state.surveyList.length > 1 ? (
                            this.state.surveyList.map((serviceObj) => {
                              serviceObj['formType'] = 'surveyform';
                              return <SurveyList serviceObj={serviceObj} languageId={this.props.langId} openBottomSheet={(i) => this.openBottomSheet(i)}/>;
                            })
                          ) : (
                            <SurveyForm tablist={this.state.tabList} inlineForm={true} serviceObj={this.state.surveyList[0]} handleChangeIndex={(i) => this.handleChangeIndex(i)}></SurveyForm>
                          )
                        ) : (<Loader isLoading={this.state.isLoading} />)
                               ) }
                      </div>) : (                      
                        tabListObj.componentId == 34 || tabListObj.path == "summary" ? (
                          <Grid
                            container
                            spacing={3}
                            className="gridcontainer case-report maplistcontainerdiv repostListContainer"
                          >
                            {reportList}
                          </Grid>
                        ) : ('')
                      )
                    }
                  </TabPanel>
                )
              })
            }

          </SwipeableViews>
          {
          this.state.openbottom && this.state && this.state.tabList && this.state.tabList.length > 0 &&
          <BottomSheet
            open={this.state.openbottom}
            preview={this.state.preview}
            onDismiss={() => this.onDismiss()}
            tablist={this.state.tabList}
            serviceObj={this.state.bottomSheetObj}
            handleChangeIndex={(i) => this.handleChangeIndex(i)}
          >
          </BottomSheet>
        }
       {/* <AiBot /> */}
      </div>
    );
  }
}

const mapStateToProps = (state) => {
  let { storeState } = state;
  return {
    templateID: getLsData('templateID') != null ? getLsData('templateID') : storeState.templateID,
    communityuid: storeState.communityId,
    langId: storeState.langId,
    componentbgcolor: storeState.componentbgcolor
  };
};

// export default connect(mapStateToProps)(Services);

const transSurvey = withTranslation()(Survey);
const ThemeSurvey = withTheme(transSurvey);
const FinalSurvey = withStyles(useStyles)(ThemeSurvey);
const routeSurvey = withRouter(FinalSurvey);
export default connect(mapStateToProps, {})(routeSurvey);
