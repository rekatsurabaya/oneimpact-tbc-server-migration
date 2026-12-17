import React, { Component } from "react";
import { connect } from "react-redux";
import i18next from "i18next";
import { withTranslation} from "react-i18next";
import Grid from "@material-ui/core/Grid";
import IconButton from "@material-ui/core/IconButton";
import HelpOutlineIcon from '@material-ui/icons/HelpOutline';
import MenuIcon from "@material-ui/icons/Menu";
import NotificationsIcon from "@material-ui/icons/Notifications";
import SlideshowIcon from "@material-ui/icons/Slideshow";
import imgUrl from "../assets/images/imageUrl.js";
import Homemenu from "./HomeMenuList";
import Tour from "reactour";
import { Link, withRouter } from "react-router-dom";
import Services from "../api/api";
import OffileDb from '../config/pouchDB';
import Loader from "./loaders/loader";
import Badge from '@material-ui/core/Badge';
import SwipeableDrawer from '@material-ui/core/SwipeableDrawer';
import Settings from "./Settings/Settings.js";
import Feedback from "./Feedback";
import {
  setSelectedComponentObject,
  resetSelectedCompnentObject,
  setBottomNavComponentObject,
  partialSetSelectedComponentObject,
  setcomponentbgcolor
} from "../redux/actions/appActions";
import {setLsData, getLsData, removeLsData}  from "../service/lsencryption";
import { logError } from "../helpers/auth.js";
import swal from "sweetalert";



// let steps = []

class Homepage extends Component {
  constructor(props) {
    super(props);

    this.state = {
      isLoading: true,
      isTourOpen: false,
      toggleDrawer: false,
      steps: [],
      feedbackflag: false,
      tourObj: {},
      headerLogo: "",
      headerLongLogo: imgUrl.longlogo,
      footerLogo: imgUrl.poweredby,
      settingsinactive: true
    };
    this.closeTour = this.closeTour.bind(this);
    this.openTour = this.openTour.bind(this);
    this.handleClose = this.handleClose.bind(this);
    this.gotoNotification = this.gotoNotification.bind(this);
    //this.addtourguideSteps = this.addtourguideSteps(this)
    this.enableSettings = this.enableSettings.bind(this);
  }

  componentDidMount() {
    OffileDb.setDatabase()
    //this.checkUserExist()
    //this.getTourGuide();
    this.getAppLogosOffline();
    this.getCommunityPrefrence();
    // this.getTranslation();
    sessionStorage.removeItem("activeTab");
    if(setLsData('patientobj')) {
      removeLsData('patientobj')
    }
  }



  getCommunityPrefrence() {
    let that = this;
    if (navigator.onLine) {
      var para = { "communityId": that.props.communityuid, }
      OffileDb.getData("feedbackflag").then(function (result) {
        console.log("feedbackflag result", result)
        if (!result.status && result.status != 404) {
          that.setState({
            feedbackflag: result.data.feedbackMobileFlag
          })
        }
        else{
          Services.getCommunitySectionLinking(para).then((res) => {
            try {
              if(res.status != 200 || res == "Error: Network Error"){
                console.log("incoming")
                that.setState({
                  isLoading:false
                })
              }
              if (res && res.data && res.data.status == 200 && res.data.data && res.data.data.length > 0) {
                if (Object.keys(res.data.data[0].keyValueMap) && Object.keys(res.data.data[0].keyValueMap).length > 0) {
                  console.log(res.data.data[0])
                  that.setState({
                    feedbackflag: res.data.data[0].feedbackMobileFlag
                  })
                  OffileDb.setData('feedbackflag', res.data.data[0])
                  console.log(that.state.feedbackflag)
                }
                that.setState({ isLoading: false });
              } else {
                that.setState({ isLoading: false });
              }
            } catch (err) {
              console.log("err::", err)
              var errorObj = {
                component: 'Homepage',
                method: 'getCommunityPrefrence',
                error: err
              }
              logError(errorObj);
            }
          })
        }
      });
      setLsData("feedbackflag",that.state.feedbackflag)
    }else{
      that.setState({
        isLoading:false
      })
    }
  }


  getTranslation() {
    const {t} = this.props;
    if (navigator.onLine) {
      var params = {
        communityId: this.props.communityuid,
        labelType: 'Mobile',
        languageId: this.props.langId
      };
      console.log("getCommunitywiseLabelsparams::",params)
      var langId = getLsData('langId') != null ? getLsData('langId') : 1;
      OffileDb.getData('tranlation-' + langId).then(function (result) {
        if (!result.status && result.status != 404) {
          let lan = result.data.locale;
          let tran = result.data.label;
          document.getElementsByTagName("body")[0].setAttribute("lag", lan);
          i18next.addResourceBundle(lan, "translations", tran, true, true);
          i18next.changeLanguage(lan);
          setLsData('langId', langId);
          this.props.setLangID(langId);
        } else {
          setLsData('langId', langId);
          swal({
            text: t("Sorry offline data for this language not available"),
            icon: "warning",
            button: t("Ok"),
          }).then((val) => {
  
          });
        }
      })
      .catch(function (err) {
          console.log("err>>>", err);
          Services.getCommunitywiseLabels(params).then((res) => {
            try {
              if(res.status != 200 || res == "Error: Network Error"){
                this.setState({
                  isLoading:false
                })
              }
              console.log("getCommunitywiseLabels>>", res);
              if (res.data.status == 200 && res.data.data) {
                let lan = res.data.data.locale;
                let tran = res.data.data.label;
                document.getElementsByTagName("body")[0].setAttribute("lag", lan);
                i18next.addResourceBundle(lan, "translations", tran, true, true);
                i18next.changeLanguage(lan);
                OffileDb.setData("tranlation-"+langId, res.data.data)
              }
            } catch (err) {
              console.log("err::", err);
              var errorObj = {
                component: 'HomePage',
                method: 'getTranslation',
                error: err
              }
              logError(errorObj);
            }
          });
      });
    }else{
      this.setState({
        isLoading:false
      })
    }
  }

  loadOfflineTrans() {
    var that = this
    const { t } = this.props;
    var langId = getLsData('langId') != null ? getLsData('langId') : 1;
    OffileDb.getData('tranlation-' + langId).then(function (result) {
      if (!result.status && result.status != 404) {
        let lan = result.data.locale;
        let tran = result.data.label;
        document.getElementsByTagName("body")[0].setAttribute("lag", lan);
        i18next.addResourceBundle(lan, "translations", tran, true, true);
        i18next.changeLanguage(lan);
        setLsData('langId', langId)
        this.props.setLangID(langId);
      } else {
        setLsData('langId', langId)
        swal({
          text: t("Sorry offline data for this language not available"),
          icon: "warning",
          button: t("Ok"),
        }).then((val) => {

        });
      }
    });
  }



  checkUserExist() {
    if(navigator.onLine){
    var uuid = window.cordova ? window.device.uuid : setLsData("deviceuuid");
    var para = {
      "communityId": this.props.communityuid,
      "serialNumber": uuid //param.deviceDetails.serialNumber,
    }
    console.log(para)
    var currentid = setLsData("templateID");
    try {
      Services.checkIfApplicantExists(para).then((res) => {
        console.log(res)
        if(res.status != 200 || res == "Error: Network Error"){
          this.setState({
            isLoading:false
          })
        }
        try {
          if (res && res.data) {
            this.getAppLogosOffline();
          } else {
            OffileDb.deleteDatabse();
            this.clearLocalStorage()
            setLsData("templateID", currentid);
            this.props.history.push("/Onboarding");
          }
        } catch (err) {
          console.log("err::", err);
          var errorObj = {
            component: 'HomePage',
            method: 'checkUserExist',
            error: err
          }
          logError(errorObj);
        }
      })

    } catch (err) {
      console.log(err);
      var errorObj = {
        component: 'HomePage',
        method: 'checkUserExist',
        error: err
      }
      logError(errorObj);
    }

  }else{
    this.setState({
      isLoading:false
    })
  }
}

  clearLocalStorage(){
    var removeKeys = ['contentList','datacleareddate','currentslideindex','parentContentId','isGreeted',"obj", "adminobj", "tempuserobj",  "deviceuuid", "i18nextLng", 'BotInnit' , '_pouch_oneImpactDb', "menuList",  "componentbgcolor", "isTourOpen" , "_pouch_check_localstorage"]
    removeKeys.forEach(obj=>{
      removeLsData(obj)
    })
  }

  getAppLogosOnline(){
    if (navigator.onLine) {
      var param = {
        communityId: this.props.communityuid,
      };
      Services.getCommunityBrandingByCommunityId(param).then((res) => {
        try {
          console.log(res)
          if(res.status != 200 || res == "Error: Network Error"){
            this.setState({
              isLoading:false
            })
          }
          if (res.status == 200) {
            let hlogo = res.data.data.brandingDetails.filter(o => o.tagline == "headerlogo").map(o => o.icon)[0] || imgUrl.logo;
            let flogo = res.data.data.brandingDetails.filter(o => o.tagline == "footerlogo").map(o => o.icon)[0] || imgUrl.stoptblogo;
            this.setState({
              headerLogo: hlogo,
              footerLogo: flogo,
              isLoading: false
            });
            OffileDb.setData('applogos', res.data.data)
          } else {
            this.setState({
              isLoading: false
            });
          }
        } catch (err) {
          console.log("err::", err);
          var errorObj = {
            component: 'HomePage',
            method: 'getAppLogosOnline',
            error: err
          }
          logError(errorObj);
        }
      })
    } else {
      this.setState({
        isLoading: false
      });
    }
  }

  getAppLogosOffline() {
    var that = this;
    OffileDb.getData("applogos").then(function (result) {
      console.log("applogos result", result)
      if (!result.status && result.status != 404) {
        let hlogo = result.data.brandingDetails.filter(o => o.tagline == "headerlogo").map(o => o.icon)[0] || imgUrl.logo;
        let flogo = result.data.brandingDetails.filter(o => o.tagline == "footerlogo").map(o => o.icon)[0] || imgUrl.stoptblogo;
        that.setState({
          headerLogo: hlogo,
          footerLogo: flogo,
          isLoading: false
        });
      }else{
        that.getAppLogosOnline();
      }
    });
  }

  getTourGuide(menulist) {
    this.loadOfflineTourguide(menulist)
  }

  getTourGuideApi(menulist) {
    const { templateID } = this.props;
    this.resizeHomeItmes();
    if (navigator.onLine) {
      var params = {
        "communityId": this.props.communityuid,
        "contentId": 75,
        "languageId": this.props.langId
      };
      Services.getStaticContent(params).then((res) => {
        try {
          if(res.status != 200 || res == "Error: Network Error"){
            this.setState({
              isLoading:false
            })
          }
          if (res.data.status == 200) {
            this.setState({
              tourObj: res.data.data.contentList[0].extension
            })
            OffileDb.setData("tourguide", res.data.data.contentList[0].extension);
            this.addtourguideSteps(res.data.data.contentList[0].extension, menulist)
          }
        } catch (err) {
          console.log("err::", err)
          var errorObj = {
            component: 'HomePage',
            method: 'getTourGuideApi',
            error: err
          }
          logError(errorObj);
        }
      });
    } else {
      this.setState({
        isLoading:false
      })
      if (templateID == 2) {
        this.resizeHomeItmes();
      }
    }
  }

  loadOfflineTourguide(menulist) {
    var that = this;
    OffileDb.getData("tourguide").then(function (result) {
      if (!result.status && result.status != 404) {
        that.setState({
          tourObj: result.data,
        });
        that.addtourguideSteps(result.data, menulist)
      } else {
        that.getTourGuideApi(menulist);
      }
    });
  }

  closeTour() {
    this.setState({ isTourOpen: false });
  }

  openTour() {
    this.setState({ isTourOpen: true });
  }

  resizeHomeItmes() {

    var homelinkbtn = document.getElementsByClassName('homemenu-linkbtn');
    var homelist = document.getElementsByClassName('homemenulisting');
    var homemenuicon = document.getElementsByClassName('homemenuicon');

    var containerHeight = document.getElementsByClassName('homepagedivcontent') && 
    document.getElementsByClassName('homepagedivcontent')[0] && 
      document.getElementsByClassName('homepagedivcontent')[0].offsetHeight;

    var hoemItemHeight = parseInt(containerHeight / homelinkbtn.length)+2 + 'px';
    for (var i = 0; i < homelinkbtn.length; i++) {
      homelinkbtn[i].style.height = hoemItemHeight;
    }
    for (var i = 0; i < homelist.length; i++) {
      homelist[i].style.height = hoemItemHeight;
    }
    for (var i = 0; i < homemenuicon.length; i++) {
      homemenuicon[i].style.height = hoemItemHeight
    }
  }

  resizeHomeItmesTempalte1() {
    var homelist = document.getElementsByClassName('homepagegrid_bgmenu');
    var containerHeight = document.getElementsByClassName('homepagegrid_bgmenu')[0].offsetHeight;
    for (var i = 0; i < homelist.length; i++) {
      homelist[i].style.height = parseInt(containerHeight) + 'px';
    }
  }



  addtourguideSteps(obj, menulist) {
    try{

      const { templateID } = this.props;
      const { t } = this.props;
      let voicebotenabled = setLsData('isVoiceBotEnabled');

      let steps = [];
      Object.entries(obj).forEach(entry => {
        const [key, value] = entry;
        let clas = key.split(" ").join("");
        if (menulist.includes(key)) {
          steps.push({
            selector: "." + clas,
            content: value,
          });
   
        }
      })
      if(voicebotenabled == "true"){
        steps.push({
          selector: ".speech-btn",
          content: t("This module acts as a virtual assistant to help you with the necessary information you need on Tuberculosis"),    
        });
      }


      var flag = getLsData("isTourOpen");
      if (flag != null) {
        this.setState({ isTourOpen: flag });
        removeLsData("isTourOpen");
      }

      this.setState({
        steps: steps,
      });

      if (templateID == 1) {
        //this.resizeHomeItmesTempalte1();
      } else if (templateID == 2) {
        this.resizeHomeItmes();
      }
    }catch(err){
      console.log("err::", err);
      var errorObj = {
        component: 'HomePage',
        method: 'addtourguideSteps',
        error: err
      }
      logError(errorObj);
    }
  }

  handleClickSetting(menuobj) {
    const {templateID} = this.props;
    if(templateID == 1){
      this.setState({
        toggleDrawer: true
      })
    } else{
      this.setState({
        isSettingSelected: true,
      })
      setLsData('componentbgcolor', "#009596")
      this.props.setcomponentbgcolor("#009596")
      this.props.setBottomNavComponentObject({});
      this.props.partialSetSelectedComponentObject(menuobj.state);
      this.props.history.replace({
        pathname: menuobj.pathname,
        state: {},
      });
    }
  }

  handleClose() {
    this.setState({ 
      toggleDrawer: false 
    });
  }

  gotoNotification(){
    this.props.history.push("/layout/Notifications");
  }

  enableSettings(status){
    console.log(status)
    this.setState({
      settingsinactive:status
    })
  }

  render() {
    const { t } = this.props;
    const { templateID } = this.props;
    return (
      <div className="onboarding-page homemenu_gridpage" style={{visibility: 'hidden'}}>
        {
          templateID == 1 && (
            <div className="backgroundivholder">
              <div className="bgdiv1">
                <div className="welcometopcurve">
                  <svg data-name="Layer 1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 120" preserveAspectRatio="none">
                    <path d="M600,112.77C268.63,112.77,0,65.52,0,7.23V120H1200V7.23C1200,65.52,931.37,112.77,600,112.77Z" className="shape-fill"></path>
                  </svg>
                </div>
              </div>
              <div className="bgdiv2"></div>
            </div>
          )
        }
        <div className="gridcontainer welcome-login-page">
          <Grid container spacing={3} className="gridcontainer">
            <Grid item xs={12} className="zero">
              <div className="homepageheaderdiv">
                <Grid container spacing={2} className="gridcontainer">
                  <Grid item xs={1} className="zero homesettings">
                    <Link
                      className={this.state.settingsinactive?'disabled-link':''}
                      onClick={
                        templateID == 1 ? ( () => this.handleClickSetting() ) : ( () =>
                        this.handleClickSetting({
                          pathname: `/layout/settings`,
                          state: {
                            name: "settings"
                          },
                        }) )
                      }
                    >
                      <IconButton
                        edge="start"
                        className="menubtn"
                        color="inherit"
                        aria-label="menu"
                      >
                        <MenuIcon />
                      </IconButton>
                    </Link>
                    {
                      <SwipeableDrawer
                      anchor={"left"}
                      open={this.state.toggleDrawer}
                      onClose={() => this.handleClose()}
                      onOpen={()=>this.setState({toggleDrawer:true})}
                      className="bottommenudrawer"
                    >
                      <Settings/>
                    </SwipeableDrawer>
                    }
                  </Grid>
                  <Grid item xs={1} className="zero text-right">
                    {
                      (this.state && this.state.feedbackflag) ? <Feedback></Feedback> : ""
                    }                  
                  </Grid>
                  <Grid item xs={8} className="zero appnameholder">
                    {
                      templateID == 1 ? (
                        <img className="stoptblogoimg" src={this.state.headerLogo} />
                      ) : (
                        <p className="zero text-center">
                          {this.state.isLoading ? (
                            <Loader isLoading={this.state.isLoading} />
                          ) : (<img className="stoptblogoimg" src={this.state.headerLogo} />)
                          }
                        </p>
                      )
                    }
                  </Grid>
                  <Grid item xs={1} className="zero">
                    {
                      templateID == 1 ? (
                      ''
                      ) : (
                        <IconButton
                          edge="start"
                          color="inherit"
                          aria-label="home"
                          className="homeicon-btn  tourguideBtn"
                          onClick={this.openTour}
                        >
                          <SlideshowIcon/>
                        </IconButton>
                      )
                    }
                  </Grid>
                  <Grid item xs={1} className="zero">
                      <IconButton
                        edge="start"
                        color="inherit"
                        aria-label="home"
                        className="homeicon-btn  notificationBtn pl-0px"
                        onClick={this.gotoNotification}
                      >
                        <Badge badgeContent={this.props.notiCounter} color="secondary">
                          <NotificationsIcon />
                        </Badge>
                      </IconButton>
                  </Grid>
                </Grid>
                <Grid container spacing={2} className="gridcontainer">
                  <Grid item xs={12} className="zero">
                    {/* <p className="getonboardedtext text-center"> <Trans> {t("HOMEPAGE")} </Trans></p> */}
                  </Grid>
                </Grid>
                {/* {
                  templateID != 1 && (
                    <div className="custom-shape-divider-bottom-1599722124">
                      <svg
                        data-name="Layer 1"
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 1200 120"
                        preserveAspectRatio="none"
                      >
                        <path
                          d="M600,112.77C268.63,112.77,0,65.52,0,7.23V120H1200V7.23C1200,65.52,931.37,112.77,600,112.77Z"
                          className="shape-fill"
                        ></path>
                      </svg>
                    </div>
                  )
                } */}
              </div>
            </Grid>

            <Grid item xs={12} className={templateID != 1 ? "homepagedivcontent" : ""}>
              <Homemenu enableSettings={this.enableSettings} setTourGuide={(menulist) => this.getTourGuide(menulist)} />
            </Grid>
          </Grid>
        </div>
        {this.state && this.state.steps && this.state.steps.length != 0 &&
          <Tour
            accentColor="#4e61bf"
            steps={this.state.steps}
            isOpen={this.state.isTourOpen}
            onRequestClose={this.closeTour}
          />
        }

      </div>
    );
  }
}
// const FinalHomepage = withRouter(withTranslation()(Homepage));

// export default FinalHomepage;
const mapStateToProps = (state) => {
  let { storeState } = state;
  return {
    templateID: getLsData('templateID') != null ? getLsData('templateID') : storeState.templateID,
    communityuid: storeState.communityId,
    langId: storeState.langId,
    notiCounter: storeState.notiCounter
  };
};

const TranslationHomepage = withTranslation()(Homepage);
const FinalHomepage = withRouter(TranslationHomepage);

export default connect(mapStateToProps, {
  setSelectedComponentObject,
  resetSelectedCompnentObject,
  setBottomNavComponentObject,
  partialSetSelectedComponentObject,
  setcomponentbgcolor
})(FinalHomepage);
