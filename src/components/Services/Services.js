import React, { Component } from "react";
import { withTranslation} from "react-i18next";
import swal from "sweetalert";
import PropTypes from "prop-types";
import {withRouter} from "react-router-dom";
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
import {setactiveTabObj,} from "../../redux/actions/appActions";
import { connect } from "react-redux";
import ApiServices from "../../api/api";
import ServicesList from "./ServicesList";
import ReportList from './ReportList';
import ServiceForm from './ServiceForm';
import Listselect1 from './listselect1.js'
import OffileDb from '../../config/pouchDB';
import { gaLogEvent, gaLogScreen } from "../../helpers/analytics";
import { db } from "../../service/firebase"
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

class Services extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isLoading: true,
      serviceList: [],
      value: 0,
      caseReportList: [],
      caseOfflineReportList: [],
      offileReportIndex: 0,
      tabList: [],
      reportcategory: [],
      reportCatName: '',
      fbReportList: [],
      openbottom: false,
      preview: false,
      bottomSheetObj: null
    };
    this.handleChange = this.handleChange.bind(this);
    this.handleChangeIndex = this.handleChangeIndex.bind(this);
    this.onOptionChange = this.onOptionChange.bind(this);
    this.syncOnlineData = this.syncOnlineData.bind(this);
  }

  componentDidMount() {
    gaLogEvent("Get Involved", '', '');
    gaLogScreen("ServicesList");
    OffileDb.setDatabase()
    this.getTablist()
    this.checkActiveTab()
    // this.loadOfflineData()
    this.getMasterCaseStatusList()
    // if (navigator.onLine) {
    this.getServicedDetails();
    // } else {
    //   this.loadOfflineData()
    // }
    let usageData = {
      'userId': getLsData("obj").userId,
      'module': 'Services',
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
    var that = this;
    if(navigator.onLine == false){
      that.setState({ isLoading: false})
    }
  }

  syncOnlineData(){
    this.componentDidMount();
  }

  getMasterCaseStatusList() {
    let that = this;
    if (navigator.onLine) {
      var param = {};
      OffileDb.getData("serviceReportFilterList").then(function (result) {
        console.log("serviceReportFilterList result>>",result)
        if (!result.status && result.status != 404) {
          that.setState({ reportcategory: result.data }) 
        }else{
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
                that.setState({ reportcategory: tempArr }) 
                OffileDb.setData('serviceReportFilterList', tempArr)
              }
              
            }catch(err){
              console.log("err::", err)
              var errorObj = {
                component: 'Services',
                method: 'getMasterCaseStatusList',
                error: err
              }
              logError(errorObj);
            }
          });
        }
      });
    }else{
      that.loadOfflineMasterCaseStatusList();
    }
  }

  loadOfflineMasterCaseStatusList() {
    var that = this;
    OffileDb.getData("serviceReportFilterList").then(function (result) {
      console.log("serviceReportFilterList result>>",result)
      if (!result.status && result.status != 404) {
        that.setState({ reportcategory: result.data }) 
      }
    });
  }

  getTablist() {
    var menuList = getLsData("menuList");
    var tab = menuList.filter(obj => obj.path == 'services');
    if (tab && tab.length > 0) {
      console.log(tab[0].childs)
      this.setState({
        tabList: tab[0].childs.filter(obj => obj.isactive && obj.visible),
      });
    }
    // var self = this;
    // var myNotiRedPage = getLsData('notiRedPage');
    // if (myNotiRedPage) {
    //   myNotiRedPage = JSON.parse(myNotiRedPage);
    //   if (myNotiRedPage.page == '/layout/services') {
    //     self.handleChange(self, 1);
    //     setLsData'notiRedPage', '');
    //   }
    // }

  }

  checkActiveTab() {
    var activetab = JSON.parse(sessionStorage.getItem('activeTab'))
    if (activetab != null && activetab['service'] != undefined) {
      this.setState({
        value: activetab['service'],
      });
      this.getReportList();
    }
  }

  getReportList() {
    if (navigator.onLine) {
      var param = {
        communityId: this.props.communityuid,
        languageId: this.props.langId,
        selectedLanguage: parseInt(this.props.langId),
        userId: getLsData("obj").userId
      };

      ApiServices.getCaseListForService(param,'slowinternet').then((res) => {
        console.log(res)
        try {
          if (res.data.status == 200) {
            this.setState({ caseReportList: res.data.data.caseList, isLoading: false });
            OffileDb.setData('serviceReportList', res.data.data.caseList)
            // var tempArr = []
            // Object.entries(res.data.data.caseList).forEach(entry => {
            //   const [key, value] = entry;
            //   if (!tempArr.includes(key)) {
            //     tempArr.push(key)
            //   }
            // })
            // this.setState({ reportcategory: tempArr })
          }
          this.loadserviceOfflineReportList()
        } catch (err) {
          console.log("err::", err)
          var errorObj = {
            component: 'Services',
            method: 'getReportList',
            error: err
          }
          logError(errorObj);
        }
      });

      // get message counts from firebase
      var userId = getLsData("obj").userId;
      let { communityuid, chatConfig, location } = { ...this.props };
      let alertroom = `${communityuid}/mobilealert/${userId}`;
      db.ref(alertroom).on("value", (snapshot) => {
        var tempArray = [];
        snapshot.forEach((snap) => {
          let chatNode = snap.val();
          tempArray.push(chatNode);
        })
        this.setState({ fbReportList: tempArray })
      });

    } else {
      this.loadOfflineReportData()
    }
  }

  getServicedDetails() {
    let that = this;
    var param = {
      communityId: that.props.communityuid,
      languageId: Number(that.props.langId),
      userId: getLsData("obj").userId
    };
    console.log(param)
    if(navigator.onLine){
      OffileDb.getData('serviceList').then(function (result) {
        console.log("serviceList result>>",result)
        if (!result.status && result.status != 404) {
          that.setState({
            serviceList: result.data,
            isLoading: false
          });
        } else {
          ApiServices.getServiceByCommunityId(param,'slowinternet').then((res) => {
            try{
              if (res && res.data && res.data.data && res.data.data.length > 0) {
                Object.entries(res.data.data).forEach(entry => {
                  var nonAIService = res.data.data.filter(s => s.isAIspecific != true)
                  console.log("nonAIService", nonAIService)
                  that.setState({ serviceList:nonAIService, isLoading: false });
                  OffileDb.setData('serviceList', nonAIService);
                })
              }
            }catch(err){
              console.log("err::", err)
              var errorObj = {
                component: 'Services',
                method: 'getServicedDetails',
                error: err
              }
              logError(errorObj);
            }
          });
        }
      });
    }else{
      that.loadOfflineData();
    }
  }

  loadOfflineData() {
    var that = this;
    OffileDb.getData('serviceList').then(function (result) {
      if (!result.status && result.status != 404) {
        that.setState({
          serviceList: result.data,
          isLoading: false
        });
      }else{
        // that.getServicedDetails();
      }
    });
  }

  loadOfflineReportData() {
    var that = this
    OffileDb.getData('serviceReportList').then(function (result) {
      if (!result.status && result.status != 404) {
        that.setState({
          caseReportList: result.data,
          isLoading: false
        });

      }
      that.loadserviceOfflineReportList()
    });

    
    OffileDb.getData('serviceReportFilterList').then(function (result) {
      if (result.status && result.status == 404) {
      } else {
        var tempArr = []
        result.data.map(o => {
          if(o.isactive) {
            tempArr.push(o.status)
          }
        })
        this.setState({ 
          reportcategory: tempArr,
          isLoading: false 
        }) 
      }
    });
  }

  loadserviceOfflineReportList() {
    var that = this
    const { t } = this.props;
    var caseReportList = this.state.caseReportList
    var tablen = this.state.tabList.length
    OffileDb.getData('serviceOfflineReportList').then(function (result) {
      if (!result.status && result.status != 404) {
        if (result.data && result.data.length > 0) {
          caseReportList['offline'] = result.data
          that.setState({
            caseReportList: caseReportList,
            caseOfflineReportList: result.data,
            isLoading: false
          });
          if (navigator.onLine && that.state.value == 1) {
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
        } else {
          //that.submitOfflineReport()
        }
      }
    })
    this.setState({ isLoading: false });
  }

  submitOfflineReport() {
    const { t } = this.props;
    if (this.state.caseOfflineReportList && this.state.offileReportIndex != this.state.caseOfflineReportList.length) {
      this.submitReportToApiData(this.state.caseOfflineReportList[this.state.offileReportIndex])
    } else {
      swal({
        text: t("Data synced successfully"),
        icon: "success",
        button: t("Ok"),
      }).then((val) => {
        OffileDb.removeData('serviceOfflineReportList')
        this.getReportList()
      });
    }
  }

  submitReportToApiData(params) {
    var self = this;
    var num = this.state.offileReportIndex + 1;
    ApiServices.addCaseForService(params).then((res) => {
      try {
        if (res.data.status == 200) {
          this.setState({ offileReportIndex: num })
          this.submitOfflineReport()
        }
      } catch (err) {
        console.log("err::", err)
        var errorObj = {
          component: 'Services',
          method: 'submitReportToApiData',
          error: err
        }
        logError(errorObj);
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
    //this.props.setactiveTabObj({'service': newValue})
    sessionStorage.setItem('activeTab', JSON.stringify({ 'service': newValue }))
  }

  handleChangeIndex(index) {
    this.setState({
      value: index,
      isLoading: true
    }, () => {
      this.getReportList();
    });
    sessionStorage.setItem('activeTab', JSON.stringify({ 'service': index }))
    //this.props.setactiveTabObj({'service': index})
  }

  formatTime(timestamp) {
    const d = new Date(timestamp);
    // const time = `${d.getDate()}/${d.getMonth() + 1
    //   }/${d.getFullYear()} ${d.getHours()}:${d.getMinutes()}`;
      const time=d.getTime()
      console.log(d)
    return time;
  }

  getReportListHtml() {
    let reportList = []
    if(this.state.caseReportList){
      Object.entries(this.state.caseReportList).forEach(entry => {
        const [key, value] = entry;
        if (this.state.reportCatName != '') {
          if (this.state.reportCatName == key) {
            value.map(caseobj => {
              let msgCounter = this.state.fbReportList.filter(msg => (msg.caseId == caseobj.caseId) && (msg.read == 0))
              caseobj.msgCounter = msgCounter.length;
              reportList.push(<ReportList key={this.formatTime(caseobj.lastModifiedDate)} openBottomSheet={(i) => this.openBottomSheet(i, true)} caseobj={caseobj} casetype={key} updateCaseList={() => this.getReportList()} />)
            })
          }
        } else {
          value.map(caseobj => {
            console.log("case:",caseobj)
            let msgCounter = this.state.fbReportList.filter(msg => (msg.caseId == caseobj.caseId) && (msg.read == 0) )
            caseobj.msgCounter = msgCounter.length;
            reportList.push(<ReportList openBottomSheet={(i) => this.openBottomSheet(i, true)} key={this.formatTime(caseobj.lastModifiedDate)}
              caseobj={caseobj} casetype={key} updateCaseList={() => this.getReportList()} />)
          })
        }
  
      })
    }

    reportList=reportList.sort((a,b)=>b.key-a.key)

    return reportList
  }

  onOptionChange(val) {
    this.setState({ reportCatName: val })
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
    console.log("templateID", templateID)
    var compcolor = getLsData('componentbgcolor')
    let colorStyles = templateID == 2 ? { background: compcolor } : {};
    let bgStyles = templateID == 2 ? { background: `url(${this.state.background})` } : {};
    let reportList = this.getReportListHtml()
    // Object.entries(this.state.caseReportList).forEach(entry => {
    //   const [key, value] = entry;
    //   value.map(caseobj => {
    //     reportList.push(<ReportList caseobj={caseobj} casetype={key} updateCaseList={() => this.getReportList()} />)
    //   })
    // })



    if (this.state.isLoading) {
      reportList = <Loader isLoading={this.state.isLoading} />
    } else if (reportList && reportList.length == 0) {
      reportList = <Loader isLoading={this.state.isLoading} />
    }


    return (
      <div className="gkdivcontent getknowledgeable_page servicespage">
        {templateID == 1 ? (
          <div className={classes.root}>
          <AppBar position="static">
            <Tabs
              value={this.state.value}
              onChange={this.handleChange}
              variant="fullWidth"
              aria-label="simple tabs example"
            >
              {this.state && this.state.tabList && this.state.tabList.length > 0
                ? this.state.tabList.map((tabListObj, index) => {
                    return (
                      <Tab label={t(tabListObj.label)} {...a11yProps(index)} />
                    );
                  })
                : ""}
            </Tabs>
          </AppBar>
          <SwipeableViews
            axis={theme.direction === "rtl" ? "x-reverse" : "x"}
            index={this.state.value}
            onChangeIndex={this.handleChangeIndex}
          >
            <TabPanel
              value={this.state.value}
              index={0}
              className="getinfotabsmaindiv service-tabs"
            >
              <div className="tabcontent">
                {this.state &&
                this.state.serviceList &&
                this.state.serviceList.length == 0 &&
                navigator.onLine == false ? (
                  <div className="no-internet" onClick={this.syncOnlineData}>
                    <div className="offline-icon">
                      <WifiOffIcon />
                    </div>
                    <div className="offline-desc">
                      {t("You are in offline mode")}
                    </div>
                  </div>
                ) : this.state &&
                  this.state.serviceList &&
                  this.state.serviceList.length > 0 ? (
                  this.state &&
                  this.state.serviceList &&
                  this.state.serviceList.length > 1 ? (
                    this.state.serviceList.map((serviceObj) => {
                      return (
                        <ServicesList
                          serviceObj={serviceObj}
                          languageId={this.props.langId}
                          openBottomSheet={(i) => this.openBottomSheet(i, false)}
                        />
                      );
                    })
                  ) : (
                    <ServiceForm
                      tablist={this.state.tabList}
                      inlineForm={true}
                      serviceObj={this.state.serviceList[0]}
                      handleChangeIndex={(i) => this.handleChangeIndex(i)}
                    ></ServiceForm>
                  )
                ) : (
                  <Loader isLoading={this.state.isLoading} />
                )}
              </div>
            </TabPanel>
            <TabPanel
              value={this.state.value}
              index={1}
              className="getinfotabsmaindiv responsetabmaindiv service-res-tabs"
            >
              <Grid
                container
                spacing={2}
                className="gridcontainer getstartedsection mt-15px selectresponseholder"
              >
                <Grid item xs={12} className="p-0">
                  {this.state &&
                    this.state.reportcategory &&
                    this.state.reportcategory.length > 0 && (
                      <Grid item xs={12}>
                        <Listselect1
                          options={this.state.reportcategory}
                          onOptionChange={(value) => {
                            this.onOptionChange(value);
                          }}
                        ></Listselect1>
                      </Grid>
                    )}
                </Grid>
              </Grid>
              <div className="tabcontent">{reportList}</div>
            </TabPanel>
          </SwipeableViews>
  
          {this.state &&
            this.state.openbottom &&
            this.state.tabList &&
            this.state.tabList.length > 0 && (
              <BottomSheet
                open={this.state.openbottom}
                preview={this.state.preview}
                onDismiss={() => this.onDismiss()}
                tablist={this.state.tabList}
                serviceObj={this.state.bottomSheetObj}
                handleChangeIndex={(i) => this.handleChangeIndex(i)}
              ></BottomSheet>
            )}
        </div>
        ) : (
          <>
          <AppBar className="tabheader dd" position="static" color="default">
          <Tabs
            value={this.state.value}
            onChange={this.handleChange}
            indicatorColor="primary"
            textColor={templateID == 1 ? "primary" : "#fff"}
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
            {/* <Tab label={t('Report')} {...a11yProps(0)} />
            <Tab label={t('Response')} {...a11yProps(1)} /> */}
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
                  {tabListObj.componentId == 30 || tabListObj.name == "report" ?
                    (
                      <div className={this.state && this.state.serviceList && this.state.serviceList.length > 1 ? "forumlistdivholder servicesList white_bg" : "forumlistdivholder servicesList"}>
                        {(this.state && this.state.serviceList && this.state.serviceList.length == 0 && navigator.onLine == false) ? (
                          <div className="no-internet" onClick={this.syncOnlineData}>
                           <div className="offline-icon"><WifiOffIcon /></div>
                           <div className="offline-desc">{t("You are in offline mode")}</div>
                         </div>
                        ) :
                        (this.state && this.state.serviceList && this.state.serviceList.length > 0) ? (
                          this.state && this.state.serviceList && this.state.serviceList.length > 1 ? (
                            this.state.serviceList.map((serviceObj) => {
                              return <ServicesList serviceObj={serviceObj} languageId={this.props.langId} openBottomSheet={(i) => this.openBottomSheet(i, false)} />;
                            })
                          ) : (
                            <ServiceForm tablist={this.state.tabList} inlineForm={true} serviceObj={this.state.serviceList[0]} handleChangeIndex={(i) => this.handleChangeIndex(i)}></ServiceForm>
                          )
                        ) : (<Loader isLoading={this.state.isLoading} />)
                        }
                      </div>) : (
                      tabListObj.componentId == 31 || tabListObj.path == "response" ? (
                        (reportList && reportList.length == 0 && navigator.onLine == false) ? (
                          <div className="no-internet" onClick={this.syncOnlineData}>
                            <div className="offline-icon"><WifiOffIcon /></div>
                            <div className="offline-desc">{t("You are in offline mode")}</div>
                          </div>
                        ) : (
                        <Grid
                          container
                          spacing={3}
                          className="gridcontainer case-report maplistcontainerdiv repostListContainer "
                        >
                          {
                            this.state && this.state.reportcategory && this.state.reportcategory.length > 0 &&
                            <Grid item xs={12} className=" pl-0px pr-0px pt-0px">
                              <Listselect1 options={this.state.reportcategory} onOptionChange={(value) => { this.onOptionChange(value) }}></Listselect1>
                            </Grid>
                          }
                          {reportList}
                        </Grid>)
                      ) : ('')
                    )
                  }
                </TabPanel>
              )
            })
          }
          {/* <TabPanel value={this.state.value} index={1} dir={theme.direction}>
            <Grid
              container
              spacing={3}
              className="gridcontainer case-report maplistcontainerdiv repostListContainer"
            >
              {reportList}
            </Grid>
          </TabPanel> */}
        </SwipeableViews>
        {
          this.state && this.state.openbottom && this.state.tabList && this.state.tabList.length > 0 &&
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
        </>
        )}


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
    activeTabObj: storeState.activeTabObj,
    componentbgcolor: storeState.componentbgcolor
  };
};

// export default connect(mapStateToProps)(Services);

const transSerives = withTranslation()(Services);
const ThemeServices = withTheme(transSerives);
const FinalServices = withStyles(useStyles)(ThemeServices);
const routeServices = withRouter(FinalServices);
export default connect(mapStateToProps, { setactiveTabObj })(routeServices);
