import React, { Component } from "react";
import PropTypes from "prop-types";
import AppBar from "@material-ui/core/AppBar";
import { withStyles, makeStyles, withTheme } from "@material-ui/core/styles";
import { withTranslation } from "react-i18next";
import BottomSheet from "../Survey/BottomSheet";
import SurveyList from "../Survey/SurveyList";
import ReportList from "../Survey/ReportList";
import { withRouter } from "react-router-dom";
import { connect } from "react-redux";
import SurveyForm from "../Survey/SurveyForm";
import WifiOffIcon from "@material-ui/icons/WifiOff";
import { setLsData, getLsData, removeLsData } from "../../service/lsencryption";
import { logError } from "../../helpers/auth";
import Loader from "../loaders/loader";
import ApiServices from "../../api/api";
import OffileDb from "../../config/pouchDB";
import SwipeableViews from "react-swipeable-views";
import swal from "sweetalert";
import Tabs from "@material-ui/core/Tabs";
import { gaLogEvent, gaLogScreen } from "../../helpers/analytics";
import Tab from "@material-ui/core/Tab";
import Typography from "@material-ui/core/Typography";
import Box from "@material-ui/core/Box";
import Grid from "@material-ui/core/Grid";
import imgUrl from "../../assets/images/imageUrl";
import ChevronRightIcon from "@material-ui/icons/ChevronRight";
import RemoveIcon from "@material-ui/icons/Remove";
import FavoriteBorderIcon from "@material-ui/icons/FavoriteBorder";
import ChatBubbleOutlineIcon from "@material-ui/icons/ChatBubbleOutline";
import SearchIcon from "@material-ui/icons/Search";
import MicIcon from "@material-ui/icons/Mic";
import FiberManualRecordIcon from "@material-ui/icons/FiberManualRecord";
import Responseselect from "./responseselect.js";

function TabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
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
    id: `simple-tab-${index}`,
    "aria-controls": `simple-tabpanel-${index}`,
  };
}

const useStyles = makeStyles((theme) => ({
  root: {
    flexGrow: 1,
    backgroundColor: theme.palette.background.paper,
  },
}));

// export default function SimpleTabs() {
//   const classes = useStyles();
//   const [value, setValue] = React.useState(0);

//   const handleChange = (event, newValue) => {
//     setValue(newValue);
//   };

//   return (
//     <div className={classes.root}>
//       <AppBar position="static">
//         <Tabs value={value} onChange={handleChange} aria-label="simple tabs example"  variant="fullWidth">
//           <Tab label="Survey" {...a11yProps(0)} />
//           <Tab label="Summary" {...a11yProps(1)} />

//         </Tabs>
//       </AppBar>
//       <TabPanel value={value} index={0} className="getinfotabsmaindiv">
//       {/* <Grid container spacing={2} className="gridcontainer menuholder searchbardiv w-95">
//           <Grid item xs={2}>
//             <SearchIcon></SearchIcon>
//           </Grid>
//           <Grid item xs={8} className="d-flex align-items-center">
//           <p>Search anything here</p>
//           </Grid>

//           <Grid item xs={2} className="d-flex align-iteme-center">
//             <MicIcon></MicIcon>
//           </Grid>
//           </Grid> */}
//           <div className="tabcontent">
//           <Grid container spacing={2} className="gridcontainer getstartedsection mt-15px">
//           <Grid item xs={2} className="d-flex justify-content-center">
//            <p className="zero d-flex"> <img className="" src={imgUrl.medkitorange} /></p>
//           </Grid>
//           <Grid item xs={8} className="getinforightcolumn d-flex justify-content-center">
//           <p className="forumtitle">COVID -19 Impact Survey</p>

//           </Grid>
//           <Grid item xs={2} className="d-flex justify-content-center">
//            <p className="zero d-flex">
//            <img className="" src={imgUrl.alerticongrey} />
//            </p>
//           </Grid>

//           </Grid>
//           <Grid container spacing={2} className="gridcontainer getstartedsection mt-15px">
//           <Grid item xs={2} className="d-flex justify-content-center">
//            <p className="zero d-flex"> <img className="" src={imgUrl.clockiconorange} /></p>
//           </Grid>
//           <Grid item xs={8} className="getinforightcolumn d-flex justify-content-center">
//           <p className="forumtitle">OneImpact Feedback</p>

//           </Grid>
//           <Grid item xs={2} className="d-flex justify-content-center">
//           <p className="zero d-flex">
//            <img className="" src={imgUrl.alerticongrey} />
//            </p>
//           </Grid>

//           </Grid>
//           <Grid container spacing={2} className="gridcontainer getstartedsection mt-15px">
//           <Grid item xs={2} className="d-flex justify-content-center">
//            <p className="zero d-flex"> <img className="" src={imgUrl.rightsorange} /></p>
//           </Grid>
//           <Grid item xs={8} className="getinforightcolumn d-flex justify-content-center">
//           <p className="forumtitle">Community Voice Survey</p>

//           </Grid>
//           <Grid item xs={2} className="d-flex justify-content-center">
//           <p className="zero d-flex">
//            <img className="" src={imgUrl.alerticongrey} />
//            </p>
//           </Grid>

//           </Grid>
//           <Grid container spacing={2} className="gridcontainer getstartedsection mt-15px">
//           <Grid item xs={2} className="d-flex justify-content-center">
//            <p className="zero d-flex"> <img className="" src={imgUrl.barrierorange} /></p>
//           </Grid>
//           <Grid item xs={8} className="getinforightcolumn d-flex justify-content-center">
//           <p className="forumtitle">Economic Burden Survey</p>

//           </Grid>
//           <Grid item xs={2} className="d-flex justify-content-center">
//           <p className="zero d-flex">
//            <img className="" src={imgUrl.alerticongrey} />
//            </p>
//           </Grid>

//           </Grid>

//           </div>

//       </TabPanel>
//       <TabPanel value={value} index={1} className="getinfotabsmaindiv responsetabmaindiv">
//       <Grid container spacing={0} className="gridcontainer getstartedsection mt-15px selectresponseholder">
//           <Grid item xs={12} className="p-0">
//           <Responseselect></Responseselect>
//           </Grid>

//           </Grid>
//           <div className="tabcontent">
//           <Grid container spacing={2} className="gridcontainer getstartedsection mt-15px">

//           <Grid item xs={9} className="getinforightcolumn d-flex justify-content-center">
//           <p className="caseidtitle">Case ID: 35475</p>
//           <p className="casenametitle">Barrier to TB care services</p>
//           <p className="casetimedetails">Raised on: 21st Aug, 2022 12:45 PM</p>

//           </Grid>
//           <Grid item xs={3} className="d-flex justify-content-center peerchatrightdiv">
//             <p className="casestatusactionbtn">
//             <a>View</a>
//             </p>
//            <p className="zero">
//            <span className='casestatus open'>Open</span>
//            </p>
//           </Grid>

//           </Grid>
//           <Grid container spacing={2} className="gridcontainer getstartedsection mt-15px">

//           <Grid item xs={9} className="getinforightcolumn d-flex justify-content-center">
//           <p className="caseidtitle">Case ID: 35474</p>
//           <p className="casenametitle">Barrier to TB support services</p>
//           <p className="casetimedetails">Raised on: 18th Aug, 2022 12:45 PM</p>

//           </Grid>
//           <Grid item xs={3} className="d-flex justify-content-center peerchatrightdiv">
//             <p className="casestatusactionbtn">
//             <a>Chat</a>
//             </p>
//            <p className="zero">
//            <span className='casestatus closed'>Closed</span>
//            </p>
//           </Grid>

//           </Grid>

//           </div>
//       </TabPanel>

//     </div>
//   );
// }

class surveypagetabs extends Component {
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
      bottomSheetObj: null,
    };
    this.handleChange = this.handleChange.bind(this);
    this.handleChangeIndex = this.handleChangeIndex.bind(this);
    this.syncOnlineData = this.syncOnlineData.bind(this);
  }

  componentDidMount() {
    gaLogEvent("Survey", "", "");
    gaLogScreen("SurveyList");
    OffileDb.setDatabase();
    this.getTablist();
    this.loadOfflineData();
    this.checkActiveTab();
    this.getSurveyDetails();
    let usageData = {
      userId: getLsData("obj").userId,
      module: "Survey",
      communityId: this.props.communityuid,
    };
    if (navigator.onLine) {
      ApiServices.saveUsageData(usageData).then((data) => {
        try {
          console.log("UsageData", data);
        } catch (err) {
          console.log("err::", err);
        }
      });
    }
  }

  getTablist() {
    var menuList = getLsData("menuList");
    var tab = menuList.filter((obj) => obj.path == "survey");
    if (tab && tab.length > 0) {
      this.setState({
        tabList: tab[0].childs.filter((obj) => obj.isactive && obj.visible),
      });
    }
  }

  syncOnlineData() {
    this.componentDidMount();
  }

  checkActiveTab() {
    var activetab = JSON.parse(sessionStorage.getItem("activeTab"));
    if (activetab != null && activetab["survey"] != undefined) {
      this.setState({
        value: activetab["survey"],
      });
      if (activetab["survey"] == 1) {
        this.getReportList();
      }
    }
  }

  getReportList() {
    var userId;
    if (getLsData("patientobj")) {
      userId = getLsData("patientobj").id;
    } else {
      userId = getLsData("obj").userId;
    }
    if (navigator.onLine) {
      var param = {
        communityId: this.props.communityuid,
        languageId: parseInt(this.props.langId),
        userId: userId,
        multipleSections: true,
      };
      ApiServices.getCaseSetForSurveyByUserId(param, "slowinternet").then(
        (res) => {
          try {
            if (res?.data?.status == 200) {
              Object.entries(res.data.data).forEach((entry) => {  
                const [key, value] = entry;
                console.log(value);
                var sname = this.state.surveyList.filter(
                  (s) => s.id == value.surveyId
                );
                console.log(sname);
                var name = "";
                if (sname && sname.length > 0) {
                  name = sname[0].name;
                }
                value["surveyName"] = name;
                value["formType"] = "caseform";
              });

              res.data.data.sort(function (a, b) {
                return new Date(b.createdAt) - new Date(a.createdAt);
              });

              this.setState({
                caseReportList: res.data.data,
                isLoading: false,
              });
              OffileDb.setData("surveyReportList", res.data.data);
              this.loadSruveyOfflineReportList();
            } else {
              this.loadSruveyOfflineReportList();
            }
          } catch (err) {
            console.log("err::", err);
            var errorObj = {
              component: "surveypagetabs",
              method: "getReportList",
              error: err,
            };
            logError(errorObj);
          }
        }
      );
    } else {
      this.loadOfflineReportData();
    }
    this.setState({
      isLoading: false,
    });
  }

  getSurveyDetails() {
    let that = this;
    var param = {
      communityId: that.props.communityuid,
      languageId: parseInt(that.props.langId),
    };
    if (navigator.onLine) {
      OffileDb.getData("surveyList").then(function (result) {
        console.log("surveyList result>>", result);
        if (result && !result.error) {
          that.setState({ surveyList: result.data });
        } else {
          ApiServices.getSurveyByCommunityId(param, "slowinternet").then(
            (res) => {
              //let newdata=res.data.data.filter(o=>o.id==25)
              //console.log("newdata",newdata)
              try {
                if (
                  res &&
                  res.data &&
                  res.data.data &&
                  res.data.data.length > 0
                ) {
                  Object.entries(res.data.data).forEach((entry) => {
                    const [key, value] = entry;
                    var nonAISurvey = res.data.data.filter(
                      (s) => s.isAIspecific != true
                    );
                    console.log("nonAISurvey", nonAISurvey);
                    that.setState({ surveyList: nonAISurvey });
                    OffileDb.setData("surveyList", nonAISurvey);
                  });
                }
              } catch (err) {
                console.log("err::", err);
                var errorObj = {
                  component: "surveypagetabs",
                  method: "getSurveyDetails",
                  error: err,
                };
                logError(errorObj);
              }
            }
          );
        }
      });
    } else {
      that.loadOfflineSurveyList();
    }
  }

  loadOfflineSurveyList() {
    var that = this;
    OffileDb.getData("surveyList").then(function (result) {
      console.log("surveyList result>>", result);
      if (result && !result.error) {
        that.setState({ surveyList: result.data });
      }
    });
  }

  handleChange(event, newValue) {
    this.setState(
      {
        value: newValue,
        isLoading: true,
      },
      () => {
        this.getReportList();
      }
    );
    sessionStorage.setItem("activeTab", JSON.stringify({ survey: newValue }));
  }

  handleChangeIndex(index) {
    this.setState(
      {
        value: index,
        isLoading: true,
      },
      () => {
        this.getReportList();
      }
    );
    sessionStorage.setItem("activeTab", JSON.stringify({ survey: index }));
  }

  loadOfflineData() {
    var that = this;
    OffileDb.getData("surveyList").then(function (result) {
      if (result.status && result.status == 404) {
        // that.getSurveyDetails()
      } else {
        that.setState({
          surveyList: result.data,
          isLoading: false,
        });
      }
    });
  }

  loadOfflineReportData() {
    var that = this;
    OffileDb.getData("surveyReportList").then(function (result) {
      if (result.status && result.status == 404) {
      } else {
        that.setState({
          caseReportList: result.data,
          isLoading: false,
        });
      }
      that.loadSruveyOfflineReportList();
    });
  }

  loadSruveyOfflineReportList() {
    var that = this;
    var caseReportList = this.state.caseReportList;
    OffileDb.getData("surveyOfflineReportList").then(function (result) {
      if (!result.status && result.status != 404) {
        if (result && result.data && result.data.length > 0) {
          caseReportList = [...caseReportList, ...result.data];

          that.setState({
            caseReportList: caseReportList,
            caseOfflineReportList: result.data,
            isLoading: false,
          });
          if (navigator.onLine) {
            that.submitOfflineReport();
          }
        }
      }
    });
  }

  submitOfflineReport() {
    const { t } = this.props;
    if (
      this.state &&
      this.state.caseOfflineReportList &&
      this.state.offileReportIndex != this.state.caseOfflineReportList.length
    ) {
      this.submitReportToApiData(
        this.state.caseOfflineReportList[this.state.offileReportIndex]
      );
    } else {
      swal({
        text: t("Data synced successfully"),
        icon: "success",
        button: t("Ok"),
      }).then((val) => {
        this.getReportList();
        OffileDb.removeData("surveyOfflineReportList");
      });
    }
  }

  submitReportToApiData(params) {
    var self = this;
    var num = this.state.offileReportIndex + 1;
    ApiServices.addCaseSetForSurveyUsingPOST(params).then((res) => {
      try {
        if (res.data.status == 200) {
          this.setState({ offileReportIndex: num });
          this.submitOfflineReport();
        }
      } catch (err) {
        console.log("err::", err);
        var errorObj = {
          component: "surveypagetabs",
          method: "submitReportToApiData",
          error: err,
        };
        logError(errorObj);
      }
    });
  }

  openBottomSheet(serviceObj, preview) {
    console.log(serviceObj);
    this.setState({
      openbottom: true,
      preview: preview,
      bottomSheetObj: serviceObj,
    });
  }

  onDismiss() {
    this.setState({
      openbottom: false,
    });
  }

  render() {
    const { classes, theme } = this.props;
    const { t } = this.props;
    const { templateID } = this.props;
    var compcolor = getLsData("componentbgcolor");
    let colorStyles = templateID == 2 ? { background: compcolor } : {};
    let bgStyles =
      templateID == 2 ? { background: `url(${this.state.background})` } : {};

    let reportList = [];
    this.state.caseReportList.map((caseobj) => {
      reportList.push(
        <ReportList
          openBottomSheet={(i) => this.openBottomSheet(i, true)}
          caseobj={caseobj}
        />
      );
    });

    if (this.state.isLoading) {
      reportList = <Loader isLoading={this.state.isLoading} />;
    } else if (reportList && reportList.length == 0) {
      reportList = <Loader isLoading={this.state.isLoading} />;
    }
    return (
      <div className="gkdivcontent getknowledgeable_page surveypage">
        {templateID == 1 && (
          <div className="backgroundivholder">
            <div className="bgdiv1">
              <div className="welcometopcurve">
                <svg
                  data-name="Layer 1"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 1200 120"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M600,112.77C268.63,112.77,0,65.52,0,7.23V120H1200V7.23C1200,65.52,931.37,112.77,600,112.77Z"
                    class="shape-fill"
                  ></path>
                </svg>
              </div>
            </div>
            <div className="bgdiv2"></div>
          </div>
        )}
        { templateID == 1 ? (
        <>
                <AppBar position="static" className="tabheader">
          <Tabs
            value={this.state.value}
            onChange={this.handleChange}
            variant="fullWidth"
            aria-label="full width tabs example"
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
          // className="infotabcontainer getaccesstabspage getinvolvedtabsmainholder"
        >
          {this.state &&
            this.state.tabList &&
            this.state.tabList.length > 0 &&
            this.state.tabList.map((tabListObj, index) => {
              return (
                <TabPanel
                  value={this.state.value}
                  index={index}
                  dir={theme.direction} className="survey-tabs"
                >
                  {tabListObj.componentId == 33 ||
                  tabListObj.path == "survey" ? (
                    <div className="getinfotabsmaindiv">
                      <div className="tabcontent">
                        {this.state &&
                        this.state.surveyList &&
                        this.state.surveyList.length == 0 &&
                        navigator.onLine == false ? (
                          <div
                            className="no-internet"
                            onClick={this.syncOnlineData}
                          >
                            <div className="offline-icon">
                              <WifiOffIcon />
                            </div>
                            <div className="offline-desc">
                              {t("You are in offline mode")}
                            </div>
                          </div>
                        ) : this.state &&
                          this.state.surveyList &&
                          this.state.surveyList.length > 0 ? (
                          this.state &&
                          this.state.surveyList &&
                          this.state.surveyList.length > 1 ? (
                            this.state.surveyList.map((serviceObj) => {
                              serviceObj["formType"] = "surveyform";
                              return (
                                <SurveyList
                                  serviceObj={serviceObj}
                                  languageId={this.props.langId}
                                  openBottomSheet={(i) =>
                                    this.openBottomSheet(i)
                                  }
                                />
                              );
                            })
                          ) : (
                            <SurveyForm
                              tablist={this.state.tabList}
                              inlineForm={true}
                              serviceObj={this.state.surveyList[0]}
                              handleChangeIndex={(i) =>
                                this.handleChangeIndex(i)
                              }
                            ></SurveyForm>
                          )
                        ) : (
                          <Loader isLoading={this.state.isLoading} />
                        )}
                      </div>
                    </div>
                  ) : tabListObj.componentId == 34 ||
                    tabListObj.path == "summary" ? (
                    <div className="getinfotabsmaindiv responsetabmaindiv">
                      {/* <Grid
                        container
                        spacing={0}
                        className="gridcontainer getstartedsection mt-15px selectresponseholder"
                      >
                        <Grid item xs={12} className="p-0">
                          <Responseselect></Responseselect>
                        </Grid>
                      </Grid> */}
                      <div className="tabcontent">{reportList}</div>
                    </div>
                  ) : (
                    ""
                  )}
                </TabPanel>
              );
            })}
        </SwipeableViews>

        {this.state.openbottom &&
          this.state &&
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
        {/* <AiBot /> */}
        </>) : (
        <>
          <AppBar className="tabheader" position="static" color="default">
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
        </>
        )}
      </div>
    );
  }
}

const mapStateToProps = (state) => {
  let { storeState } = state;
  return {
    templateID:
      getLsData("templateID") != null
        ? getLsData("templateID")
        : storeState.templateID,
    communityuid: storeState.communityId,
    langId: storeState.langId,
    componentbgcolor: storeState.componentbgcolor,
  };
};

// export default connect(mapStateToProps)(Services);

const transsurveypagetabs = withTranslation()(surveypagetabs);
const Themesurveypagetabs = withTheme(transsurveypagetabs);
const Finalsurveypagetabs = withStyles(useStyles)(Themesurveypagetabs);
const routesurveypagetabs = withRouter(Finalsurveypagetabs);
export default connect(mapStateToProps, {})(routesurveypagetabs);
