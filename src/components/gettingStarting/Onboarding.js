import React, { Component } from "react";
import { withTranslation, Trans } from "react-i18next";
import { Link, withRouter } from "react-router-dom";
import { connect } from "react-redux";
import Grid from "@material-ui/core/Grid";
import Button from "@material-ui/core/Button";
import Langpref from "./Langpref";
import imgUrl from "../../assets/images/imageUrl.js";
import Loginselect from '../Template/loginselect.js';
import Logincheckbox from '../Template/logincheckbox.js';
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import Services from "../../api/api";
import OffileDb from '../../config/pouchDB';
import Loader from "../loaders/loader";
import { v4 as uuidv4 } from "uuid";
import swal from "sweetalert";
import Header from "./Header";
import { settemplateID } from "../../redux/actions/appActions";
import Teamp1Termspage from './Teamp1Termspage';
import { gaLogEvent, gaLogScreen } from "../../helpers/analytics";
import Forceupdate from "./Forceupdate";
import WifiOffIcon from '@material-ui/icons/WifiOff';
import { setLsData, getLsData, removeLsData } from "../../service/lsencryption";
import { logError } from "../../helpers/auth";
import { Dialog, DialogActions, DialogContent, DialogContentText, FormControlLabel, Radio, RadioGroup, TextField, TextareaAutosize } from "@material-ui/core";
import Slide from '@material-ui/core/Slide';
import RoomIcon from '@material-ui/icons/Room';
import CallIcon from '@material-ui/icons/Call';
import MailIcon from '@material-ui/icons/Mail';
import CloseIcon from '@material-ui/icons/Close';
import ThumbUpIcon from '@material-ui/icons/ThumbUp';
import docUrl from "../../assets/doc/docUrl";

import AccountCircleIcon from '@material-ui/icons/AccountCircle';
import ExitToAppIcon from '@material-ui/icons/ExitToApp';
import PermContactCalendarIcon from '@material-ui/icons/PermContactCalendar';


// const Forceupdate = lazy(() => import('./Forceupdate'));
// const Langpref = lazy(() => import('./Langpref'));
// const Header = lazy(() => import('./Header'));
// const Teamp1Termspage = lazy(() => import('./Teamp1Termspage'));
class Onboarding extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isLoading: true,
      templateID: props.templateID,
      appversion: "1.0.0",
      headerLogo: "",
      footerLogo: imgUrl.poweredby,
      brandaing: [],
      headerBackButton: false,
      checkTosVal: false,
      checkedPrivacy: false,
      logovisible: false,
      contentList: null,
      assistedmodelflag: false,
      userPresent: false,
      tentangModal: false,
      panduanModal: false,
      kirimUmpanModal: false,
    };
    this.handleCheckTos = this.handleCheckTos.bind(this);
    this.handlePrivacyCheck = this.handlePrivacyCheck.bind(this);
    this.facilitatorLogin = this.facilitatorLogin.bind(this);
    this.syncOnlineData = this.syncOnlineData.bind(this);
    this.clearAllData = this.clearAllData.bind(this);
    this.getAssistedModelFlag = this.getAssistedModelFlag.bind(this)
    // this.sendWhatsppMessage = this.sendWhatsppMessage.bind(this)
  }


  componentDidMount() {
    OffileDb.setDatabase()
    gaLogEvent("Get onboarded", '', '');
    gaLogScreen("Onboarding");
    //this.getCommunityPrefrence()
    this.getTemplateID()
    let newcom = getLsData("NewCommunityId");
    let newurl = getLsData('NewServiceUrl');
    if (newcom == true || newurl == true) {
      // this.props.history.push("/Onboarding");
      this.clearAllData();

    }
    let deviceuuid = getLsData('deviceuuid');
    removeLsData("firstBleeding");
    if (!getLsData('BotInnit')) {
      setLsData('BotInnit', "false");
    }
    setLsData('isGreeted', "false");
    let userObj = getLsData('obj');
    // if (deviceuuid && userObj) {
    //   // this.props.history.push("/layout");
    // } else {
    //   // this.checkUserExist()
    // }
    console.log("userobj", userObj);

    this.setState({userObject: userObj})
    
    // this.getAppVersion();
    this.getAppLogos();
    this.getContentListByCommunityId();
    //this.checkAuthUser();
    this.getAssistedModelFlag();
    const CommunityId = getLsData('CommunityId');
    if (CommunityId) {
      this.setState({ headerBackButton: true })
    } else {
      this.setState({ headerBackButton: false })
    }
    this.onActiveInternet();
    if (window.cordova && window.cordova.platformId == 'ios') {
      var body = document.body;
      body.classList.add("ios");
      window.cutout.has()
        .then(function (result) {
          if (result) {
            var body = document.body;
            body.classList.add("iphone");
          }
        });
    }


  }

  onActiveInternet() {
    var that = this;
    if (window.cordova) {
      document.addEventListener('deviceready', function () {
        document.addEventListener("online", function () {
          if (navigator.onLine && window.location.hash == '#/Onboarding') {
            window.location.reload();
          }
        }, false);
        document.addEventListener("offline", function () {
          setTimeout(function () {
            that.setState({ isLoading: false })
          }, 500);
        }, false);
      })
    }
  }

  clearAllData() {
    var currentid = getLsData("templateID");
    var fcmToken = getLsData('fcmToken');
    // auth().signOut();
    OffileDb.deleteDatabse();
    this.clearLocalStorage();
    this.props.history.push("/Onboarding");
    setLsData('langId', this.props.langId);
    setLsData("templateID", currentid);
    setLsData('fcmToken', fcmToken);

    // this.props.history.push("/Onboarding");
    // if (myState.communityId) {
    //   this.props.history.push("/Onboarding");
    // } else {
    //   this.props.history.push("/CommunityList");
    // }
  }

  clearLocalStorage() {
    var removeKeys = [
      'contentList',
      'cmshistroy',
      'parentContentId',
      'currentslideindex',
      'datacleareddate',
      'isGreeted',
      "obj",
      "adminobj",
      "tempuserobj",
      "i18nextLng",
      'BotInnit',
      '_pouch_oneImpactDb',
      "menuList",
      "componentbgcolor",
      "isTourOpen",
      "_pouch_check_localstorage",
      'healthworkerflag',
      'isVoiceBotEnabled',
      'mapfilters',
      'NewCommunityId',
      'NewServiceUrl',
      'Proximity',
      'GoogleProximity'
    ]
    removeKeys.forEach(obj => {
      removeLsData(obj)
    })
  }


  // checkAuthUser() {
  //   if(navigator.onLine){
  //     var self = this;
  //     var FBuser = getLsData('FBuser')
  //     let user = auth().currentUser
  //     if (user == null && FBuser != null) {
  //       signInAnonymously().then((res) => {
  //         auth().onAuthStateChanged((user) => {
  //           console.log("updateProfile error>>", user);
  //           if (user) {
  //             user.updateProfile({
  //               displayName: FBuser != null ? FBuser.displayName : "",
  //               photoURL: FBuser != null ? FBuser.photoURL : "",
  //               uid: FBuser != null ? FBuser.uid : user.uid,
  //             }).then(function (res) {
  //               console.log("updateProfile error>>", res);
  //             }).catch(function (error) {
  //               console.log("updateProfile error>>", error);
  //             });
  //           } else {
  //             console.log("error>>", user);
  //           }
  //         });
  //       }).catch((err) => console.log("err>>>", err));
  //     }
  //   }
  // }

  getCommunityPrefrence() {
    if (navigator.onLine) {
      var para = { "communityId": this.props.communityuid, }
      Services.getCommunitySectionLinking(para).then((res) => {
        try {
          console.log(res.data)
          if (res.status != 200 || res == "Error: Network Error") {
            console.log("incoming")
            this.setState({
              isLoading: false
            })
          }
          if (res && res.data && res.data.status == 200 && res.data.data.length > 0) {
            console.log(res.data.data[0].keyValueMap)
            if (Object.keys(res.data.data[0].keyValueMap) && Object.keys(res.data.data[0].keyValueMap).length > 0) {
              this.applyThemeColor(res.data.data[0].keyValueMap)
              OffileDb.setData('themeColor', res.data.data[0].keyValueMap)
            }
            this.setState({ isLoading: false });
          } else {
            this.setState({ isLoading: false });
          }
        } catch (err) {
          console.log("err::", err)
          var errorObj = {
            component: 'Onboarding',
            method: 'getCommunityPrefrence',
            error: err
          }
          logError(errorObj);
        }
      })
    } else {
      this.setState({
        isLoading: false
      })
    }
  }

  applyThemeColor(colorObj) {
    console.log(colorObj)
    var r = document.querySelector(':root');
    for (var key in colorObj) {
      r.style.setProperty('--' + key, colorObj[key]);
    }
  }

  getTemplateID() {
    setLsData('templateID', getLsData('templateID') ? getLsData('templateID') : 1); // Change this for templating
    this.props.settemplateID(getLsData('templateID') ? getLsData('templateID') : 1) // Change this for templating
    if (navigator.onLine) {
      var para = {
        "communityId": this.props.communityuid,
      }
      console.log("getTemplateID para::", para)
      Services.getTemplatesByCommunityId(para).then((res) => {
        try {
          if (res.status != 200 || res == "Error: Network Error") {
            console.log("incoming")
            this.setState({
              isLoading: false
            })
          }
          if (res && res.data && res.data.status == 200 && res.data.data && res.data.data.templateList.length > 0) {
            var tempid = res.data.data.templateList.filter(obj => obj.isDefault)
            console.log(tempid)
            if (tempid && tempid.length > 0 && tempid[0].templateId != this.props.templateID) {
              this.setState({ templateID: tempid[0].templateId });
              this.props.settemplateID(tempid[0].templateId)
              setLsData('templateID', tempid[0].templateId);
              document.getElementsByTagName("body")[0].setAttribute("data-theme", tempid[0].templateId == 1 ? 'template1' : 'template2');
            }
            this.setState({ isLoading: false });
          } else {
            this.setState({ isLoading: false });
          }
        } catch (err) {
          console.log("err::", err)
          var errorObj = {
            component: 'Onboarding',
            method: 'getTemplateID',
            error: err
          }
          logError(errorObj);
        }
      })
    } else {
      this.setState({ isLoading: false });
    }
  }

  checkUserExist(param) {
    if (navigator.onLine) {
      if (window.cordova) {
        var para = {
          "communityId": this.props.communityuid,
          "serialNumber": window.device.uuid //param.deviceDetails.serialNumber,
        }
        Services.checkIfApplicantExists(para).then((res) => {
          try {
            if (res.status != 200 || res == "Error: Network Error") {
              console.log("incoming")
              this.setState({
                isLoading: false
              })
            }
            if (res && res.data.status == 200) {
              setLsData(
                "obj",
                {
                  roleId: res.data.data.roleId,
                  roleType: res.data.data.roleType,
                  userId: res.data.data.userId,
                  userType: res.data.data.userType,
                }
              );
              setLsData("deviceuuid", window.device.uuid);
              this.props.history.push("/Welcomemsgpage1");
            }
          } catch (err) {
            console.log("err::", err)
            var errorObj = {
              component: 'Onboarding',
              method: 'checkUserExist',
              error: err
            }
            logError(errorObj);
          }
        })
      }
    } else {
      this.setState({
        isLoading: false
      })
    }
  }

  getAppVersion() {
    var param = {
      id: this.props.communityuid,
    };
    if (navigator.onLine) {
      Services.getAppVersion(param).then((res) => {
        try {
          if (res.status != 200 || res == "Error: Network Error") {
            console.log("incoming")
            this.setState({
              isLoading: false
            })
          }
          this.setState({ appversion: res.data.data.appVersion });
        } catch (err) {
          console.log("err::", err)
          var errorObj = {
            component: 'Onboarding',
            method: 'getAppVersion',
            error: err
          }
          logError(errorObj);
        }
      })
    } else {
      this.setState({
        isLoading: false
      })
    }
  }

  getAppLogos() {
    let that = this;
    if (navigator.onLine) {
      var param = {
        communityId: that.props.communityuid,
      };
      OffileDb.getData('applogos').then(function (result) {
        console.log("applogos result", result)
        if (!result.status && result.status != 404) {
          let hlogo = result.data.brandingDetails.filter(o => o.tagline == "headerlogo").map(o => o.icon)[0] || imgUrl.logo;
          let flogo = result.data.brandingDetails.filter(o => o.tagline == "footerlogo").map(o => o.icon)[0] || imgUrl.poweredby;
          let logovisiblee = result.data.isLogoVisible;
          console.log("logovisiblee::", logovisiblee)
          that.setState({
            headerLogo: hlogo,
            footerLogo: flogo,
            logovisible: logovisiblee,
            isLoading: false
          });
        } else {
          Services.getCommunityBrandingByCommunityId(param, 'slowinternet').then((res) => {
            try {
              console.log(res)
              if (res.status != 200 || res == "Error: Network Error") {
                console.log("incoming")
                that.setState({
                  isLoading: false
                })
              }
              if (res.status == 200 && res.data.data && res.data.data.isLogoVisible) {
                let hlogo = res.data.data.brandingDetails.filter(o => o.tagline == "headerlogo").map(o => o.icon)[0] || imgUrl.logo;
                let flogo = res.data.data.brandingDetails.filter(o => o.tagline == "footerlogo").map(o => o.icon)[0] || imgUrl.poweredby;
                let logovisiblee = res.data.data.isLogoVisible;
                console.log("logovisiblee::", logovisiblee)
                that.setState({
                  headerLogo: hlogo,
                  footerLogo: flogo,
                  logovisible: logovisiblee,
                  isLoading: false
                });
                OffileDb.setData('applogos', res.data.data)
              } else {
                that.setState({
                  isLoading: false
                });
              }
            } catch (err) {
              console.log("err::", err)
              var errorObj = {
                component: 'Onboarding',
                method: 'getAppLogos',
                error: err
              }
              logError(errorObj);
            }
          })
        }
      });
    } else {
      that.setState({
        isLoading: false
      })
      console.log("offline")
      that.getAppLogosOffline();
    }
  }

  getAppLogosOffline() {
    var that = this;
    OffileDb.getData("applogos").then(function (result) {
      console.log("applogos result", result)
      if (!result.status && result.status != 404) {
        let hlogo = result.data.brandingDetails.filter(o => o.tagline == "headerlogo").map(o => o.icon)[0] || imgUrl.logo;
        let flogo = result.data.brandingDetails.filter(o => o.tagline == "footerlogo").map(o => o.icon)[0] || imgUrl.stoptblogo;
        let logovisiblee = result.data.isLogoVisible;
        console.log("logovisiblee::", logovisiblee)
        that.setState({
          headerLogo: hlogo,
          footerLogo: flogo,
          logovisible: logovisiblee,
          isLoading: false
        });
      }
    });
  }

  getContentListByCommunityId() {
    const { t } = this.props;
    if (navigator.onLine) {
      var param = {
        communityId: this.props.communityuid,
      };
      console.log("getContentListByCommunityId", param)
      Services.contentListByCommunityId(param).then((res) => {
        try {
          console.log(res)
          if (res.status != 200 || res == "Error: Network Error") {
            console.log("incoming")
            this.setState({
              isLoading: false
            })
            swal({
              text: t("Facing Network Error"),
              icon: "warning",
              button: t("Reload"),
              closeOnClickOutside: false,
              allowOutsideClick: false,
              allowEscapeKey: false,
            }).then((val) => {
              window.location.reload(true);
            });
          }
          if (res.status == 200) {
            console.log("contentListByCommunityId::", res.data.data.contentTypeList);
            var tempobj = res.data.data.contentTypeList;
            this.setState({ contentList: tempobj })
            // setLsData('contentList', JSON.stringify(tempobj))
            setLsData('contentList', tempobj)
          }
        } catch (err) {
          console.log("err::", err)
          var errorObj = {
            component: 'Onboarding',
            method: 'getContentListByCommunityId',
            error: err
          }
          logError(errorObj);
        }
      })
    } else {
      this.setState({
        isLoading: false
      })
    }
  }

  addGuestUser() {
    const { t } = this.props;
    if (navigator.onLine) {
      let uuid = uuidv4();
      let channelType = '';
      if (!window.cordova) {
        channelType = 'webapp'
      }
      setLsData("deviceuuid", uuid);
      var param = {
        communicationDetails: {
          fcmId: getLsData('fcmToken'),
          channel: channelType
        },
        communityId: this.props.communityuid,
        deviceDetails: {
          serialNumber: uuid,
        },
        profile: {
          location: {
            coordinates: [this.state.lat, this.state.lng],
            type: "point",
          },
        },
        preferredLanguageId: this.props.langId,
        geoLocation: false
      };
      if (window.cordova) {
        param.deviceDetails['uuid'] = window.device.uuid
        param.deviceDetails['cordova'] = window.device.cordova
        param.deviceDetails['manufacturer'] = window.device.manufacturer
        param.deviceDetails['model'] = window.device.model
        param.deviceDetails['platform'] = window.device.platform
        param.deviceDetails['serialNumber'] = window.device.uuid
        param.deviceDetails['version'] = window.device.version
        setLsData("deviceuuid", window.device.uuid);
      }
      console.log("addApplicant(param)", param);
      Services.addApplicant(param).then((res) => {
        if (res.status != 200 || res == "Error: Network Error") {
          console.log("incoming")
          this.setState({
            isLoading: false
          })
        }
        if (res.data.status == 200) {
          setLsData(
            "obj",
            {
              roleId: res.data.data.roleId,
              roleType: res.data.data.roleType,
              userId: res.data.data.userId,
              userType: res.data.data.userType,
            }
          );
          var contentList = getLsData('contentList');
          if (contentList && contentList.filter(obj => obj.contentId == 75 && obj.isactive).length > 0) {
            this.props.history.push("/Welcomemsgpage1");
          } else {
            this.props.history.push("/Welcomemsgpage1");
            //this.props.history.push("/layout");
          }
        }

      }).catch((error) => {
        console.log("getRequest err>>", error);
        this.checkUserExist()
      });
    } else {
      this.setState({
        isLoading: false
      })
      swal({
        title: t("Unstable Internet Connection"),
        text: t("Please check network connection"),
        icon: "success",
        button: t("Ok"),
      }).then((val) => {
      });
    }
  }

  handleCheckTos(val) {
    console.log("handleCheckTos", val)
    this.setState({ checkTosVal: val })
  }


  handlePrivacyCheck(val) {
    console.log("handlePrivacyCheck", val)
    this.setState({ checkedPrivacy: val })
  }

  checkTosVal() {
    const { t } = this.props;
    const { templateID } = this.props;
    var contentList = getLsData('contentList');
    // if (templateID != 2) {
    //   this.redirectToNextPage()
    // } else {
    if (contentList && contentList && contentList.filter(obj => obj.contentId == 74 && obj.isactive).length > 0) {
      if (this.state.checkTosVal && this.state.checkedPrivacy) {
        this.redirectToNextPage()
      } else {
        swal({
          title: t(this.getErrrmsg()),
          icon: "warning",
          button: t("Ok")
        })
      }
    } else {
      this.redirectToNextPage()
    }
    //}
  }


  getErrrmsg() {
    if (!this.state.checkedPrivacy && !this.state.checkTosVal) {
      return 'Please agree to the terms of service and privacy policy'
    } else if (!this.state.checkedPrivacy) {
      return 'Please agree to the privacy policy'
    } else {
      return 'Please agree to the terms of service'
    }
  }

  // redirectToNextPage() {
  //   var self = this;
  //   const { templateID } = this.props;
  //   var contentList = getLsData('contentList');
  //   if (templateID != 2) {
  //     if (contentList.filter(obj => obj.contentId == 74 && obj.isactive).length > 0) {
  //       self.props.history.push(`/tos1`);
  //     } else if (contentList.filter(obj => obj.contentId == 76 && obj.isactive).length > 0) {
  //       self.props.history.push(`/Welcomemsgpage1`);
  //     } else if (contentList.filter(obj => obj.contentId == 73 && obj.isactive).length > 0) {
  //       if (contentList.filter(obj => obj.contentId == 73 && obj.isactive && obj.viewType == "Vertical view").length > 0) {
  //         self.props.history.push(`/OnboardingRegVertical`);
  //       } else {
  //         self.props.history.push(`/Onboardingslider`);
  //       }
  //     } else {
  //       this.addGuestUser();
  //     }
  //   } else {
  //     if (contentList.filter(obj => obj.contentId == 76 && obj.isactive).length > 0) {
  //       self.props.history.push(`/Welcomemsgpage1`);
  //     } else if (contentList.filter(obj => obj.contentId == 73 && obj.isactive).length > 0) {
  //       if (contentList.filter(obj => obj.contentId == 73 && obj.isactive && obj.viewType == "Vertical view").length > 0) {
  //         self.props.history.push(`/OnboardingRegVertical`);
  //       } else {
  //         self.props.history.push(`/Onboardingslider`);
  //       }
  //     } else {
  //       //self.props.history.push(`/Onboardingslider`);
  //       this.addGuestUser();
  //     }
  //   }
  // }

  redirectToNextPage() {
    var self = this;
    const { templateID } = this.props;
    var contentList = getLsData("contentList");
    if (templateID != 1) {
      if (contentList &&
        contentList.filter((obj) => obj.contentId == 74 && obj.isactive)
          .length > 0
      ) {
        self.props.history.push(`/Welcomemsgpage1`);
      } else if (
        contentList &&
        contentList.filter((obj) => obj.contentId == 76 && obj.isactive)
          .length > 0
      ) {
        self.props.history.push(`/Welcomemsgpage1`);
      } else if (
        contentList &&
        contentList.filter((obj) => obj.contentId == 73 && obj.isactive)
          .length > 0
      ) {
        if (
          contentList &&
          contentList.filter(
            (obj) =>
              obj.contentId == 73 &&
              obj.isactive &&
              obj.viewType == "Vertical view"
          ).length > 0
        ) {
          self.props.history.push(`/Welcomemsgpage1`);
        } else {
          self.props.history.push(`/Welcomemsgpage1`);
        }
      } else {
        this.addGuestUser();
      }
    } else {
      if (
        contentList &&
        contentList.filter((obj) => obj.contentId == 76 && obj.isactive)
          .length > 0
      ) {
        self.props.history.push(`/Welcomemsgpage1`);
      } else if (
        contentList.filter((obj) => obj.contentId == 73 && obj.isactive)
          .length > 0
      ) {
        if (
          contentList &&
          contentList.filter(
            (obj) =>
              obj.contentId == 73 &&
              obj.isactive &&
              obj.viewType == "Vertical view"
          ).length > 0
        ) {
          self.props.history.push(`/Welcomemsgpage1`);
        } else {
          self.props.history.push(`/Welcomemsgpage1`);
        }
      } else {
        //self.props.history.push(`/Onboardingslider`);
        this.addGuestUser();
      }
    }
  }

  facilitatorLogin() {
    console.log("facilitatorLogin")
    this.props.history.push(`/Userlogin`);
  }

  syncOnlineData() {
    this.componentDidMount();
  }

  getAssistedModelFlag() {
    if (navigator.onLine) {
      var param = {
        communityId: this.props.communityuid,
      };
      Services.getAssistedModelFlag(param).then((res) => {
        try {
          console.log(res)
          if (res.status != 200 || res == "Error: Network Error") {
            console.log("incoming")
            this.setState({
              isLoading: false
            })
          }
          if (res.status == 200) {

            this.setState({
              assistedmodelflag: res.data.data,
              isLoading: false
            })

          }
        } catch (err) {
          console.log("err::", err)
          var errorObj = {
            component: 'Onboarding',
            method: 'getAssistedModelFlag',
            error: err
          }
          logError(errorObj);
        }
      })
    } else {
      this.setState({
        isLoading: false
      })
    }
  }

  goToRegistration(){
    
    console.log("user obj", this.state.userObject);
    if(this.state.userObject){
      this.props.history.push("/layout/services");
    }
    else{
      this.props.history.push(`/Userlogin`);
    }
  }

  goToLaporInformation(){
    this.props.history.push('/LaporInformation')
  }

  goToLaporDaftar(){
    this.props.history.push('/LaporDaftar')
  }

  goToLaporHotline(){
    this.props.history.push('/LaporHotline')
  }

  goToLaporParalegal(){
    this.props.history.push('/LaporParalegal')
  }

  // goToLaporPendaftaran(){
  //   console.log("user obj", this.state.userObject);
  //   if(this.state.userObject){
  //     this.props.history.push("/layout/services");
  //   }
  //   else{
  //     this.props.history.push(`/Userlogin`);
  //   }
  // }

  goToUserProfile(){
    // this.props.history.push('/UserProfile')
    if(getLsData("regiscomplete") == true){
      this.props.history.push('/UserProfile')
    }
  }

  logoutUser(){
    this.clearLocalStorage();
    const { t } = this.props;
    swal({
      text: t("You have successfully logged out!"),
      // icon: "warning",
      button: t("Ok")
    }).then(() => {
        window.location.reload()
    });
  }
  // sendWhatsppMessage(){
  //   var parms = {
  //     to: '+919594939470',
  //     message: "New survey has been raised. Please check."
  //   }
  //   Services.sendWhatsAppMessage(parms).then((res) => {
  //     console.log("sendWhatsAppMessage res", res)
  //   });
  // }

  render() {
    const { t } = this.props;
    const { templateID } = this.props;
    var contentList = this.state.contentList
    let templateid = getLsData('templateID')
    console.log("templateID", templateid);
    console.log("assistedmodelflag", this.state.assistedmodelflag)
    var userObj = getLsData('obj');
    console.log("userObj", userObj)
    
    const Transition = React.forwardRef(function Transition(props, ref) {
      return <Slide direction="up" ref={ref} {...props} />;
    });

    // MOdal open close methods
    const tentangOpen = () => {
      this.setState({tentangModal: true})
    };
  
    const tentangClose = () => {
      this.setState({tentangModal: false})
    };
    
    const panduanOpen = () => {
      this.setState({panduanModal: true})
    };
  
    const panduanClose = () => {
      this.setState({panduanModal: false})
    };

    const kirimOpen = () => {
      this.setState({kirimUmpanModal: true})
    };
  
    const kirimClose = () => {
      this.setState({kirimUmpanModal: false})
    };
    

    return (
     <div>
      
      <Grid container spacing={2} className="mx-auto px-20px pt-4 pb-0">
        <Grid item xs={12} className="row d-flex align-items-center justify-content-center mx-auto">
          <Grid container spacing={2} >
              {/* <Link onClick ={() => this.sendWhatsppMessage()}>
                <Button 
                  type="submit"
                  variant="contained"
                  color="primary"
                  disableElevation
                  className="profilesubmitbtn bluebtn"  
                >
                  <AccountCircleIcon></AccountCircleIcon>
                  {t('Whatsapp')}
                </Button>
              </Link> */}
             
            <Grid item xs={12} className="loginbtnholder">
              <Link className="mr-20px" onClick ={() => {userObj ? this.logoutUser() : this.goToRegistration()}}>
                <Button 
                  type="submit"
                  variant="contained"
                  color="primary"
                  disableElevation
                  className="profilesubmitbtn bluebtn"  
                >
                  {userObj ? (
                    <>
                      <ExitToAppIcon></ExitToAppIcon>
                      {t('Logout')}
                    </>
                    ) : (
                    <>
                      <AccountCircleIcon></AccountCircleIcon>
                      {t('Login')}
                    </>
                  )}
                </Button>
              </Link>
            </Grid>
        
          </Grid>
        </Grid>
      </Grid>
      
      <div class="container">
        <div class="col-lg-10 mx-auto p-4">
            <div class="row d-flex align-items-center justify-content-center headerlogorowdiv">

                <div class="d-inline w-fitcontent">
                    <img src={imgUrl.logo1} className="img-fluid "/>
                    <img src={imgUrl.logo2} className="img-fluid h-100px"/>
                    <img src={imgUrl.logo3} className="img-fluid h-100px"/>
                </div>
            </div>
      </div>
      
      
      <div class="col-lg-11 mx-auto p-5 pt-4">
          <div class="row d-flex align-items-center justify-content-center">
              <div class="col-lg-12">
                  <p class="text-center mb-0 mt-0 apptitle">Aplikasi Pengaduan Bagi
                      <br/> Komunitas dan Orang Terdampak TBC
                  </p>
              </div>
          </div>
      </div>
      <Grid container spacing={2}>
          <Grid item xs={10} className="mx-auto d-flex">
      <Grid item xs={4}>
                        <p class="text-center mb-0">
                            <img src={imgUrl.menuimg1} class="img-fluid w-145px" onClick={tentangOpen}/>
                        </p>
                        <p class="text-center mb-0 sublinks">Tentang Aplikasi</p>
        <Dialog
          id="tentangModal"
          open={this.state.tentangModal}
          // TransitionComponent={Transition}
          // keepMounted
          onClose={tentangClose}
          maxWidth={"lg"}
        
      >
        <DialogContent className="modal-body">
          <DialogContentText >
          <h2>
              Laportbc.id adalah aplikasi berbasis website yang bertujuan sebagai media
              kampanye “ketahui hakmu” bagi para pasien dan penyintas TBC, pemberdayaan
              pasien/penyintas TBC dan komunitas agar dapat mengakses pengetahuan seputar TBC,
              dan mendorong perubahan ke arah yang lebih baik atas situasi yang dialaminya
              dengan mengangkat sebuah aduan, serta sebagai umpan balik dari pasien/ penyintas
              atau komunitas untuk perbaikan layanan.
          </h2>
          <h2>
              Selanjutnya hal tersebut akan dipantau serta ditindak-lanjuti oleh tim. Aplikasi
              ini terus melakukan pembenahan dan memungkinkan menerima masukan dari seluruh
              pihak agar Community-based Monitoring and Feedback Mechanism (CBMF) dapat
              berjalan dengan lebih baik.​

          </h2>
          <Grid container spacing={2}>
          <Grid item xs={12} className="mx-auto d-flex">
      <Grid item xs={4}>
        <img src={imgUrl.modalimg1} class="img-fluid" />
      </Grid>
      <Grid item xs={8}>
      <p class="headingtitle">Hubungi Kami </p>
      <Grid container spacing={2}>
        <Grid item xs={1} className="">
        <p className="mt-0">
          <RoomIcon className="contacticon"></RoomIcon>
        </p>
        </Grid>
        <Grid item xs={11} className="">
          <p class="contactdetails">Jl. Sepat Buntu No.1, RW.2, Kebagusan,
            Kec. Ps. Minggu, Kota<br/> Jakarta Selatan, DKI Jakarta 12520
          </p>
        </Grid>
      </Grid>
      <Grid container spacing={2}>
        <Grid item xs={1} className="">
        <p className="mt-0">
        <CallIcon className="contacticon"></CallIcon>
        </p>
        </Grid>
        <Grid item xs={11} className="">
        <p class="contactdetails">0812-1010-0933
                              <br/> 0812-2363-6375
                          </p>
        </Grid>
      </Grid>
      <Grid container spacing={2}>
        <Grid item xs={1} className="">
       
        <p className="mt-0">
                              <MailIcon className="contacticon"></MailIcon>
                          </p>
       
        </Grid>
        <Grid item xs={11} className="">
        <p class="contactdetails">info@poptbindonesia.org
                              <br/> poptbindonesia@gmail.com

                          </p>
        </Grid>
      </Grid>
      </Grid>
      </Grid>
      </Grid>
          
      </DialogContentText>
      </DialogContent>
        <Button className="modal-close" onClick={tentangClose}>
          <CloseIcon></CloseIcon>
        </Button>
      </Dialog>
      {/* <TentangModal dialogOpen={dialogOpen} tentangClose={tentangClose}/> */}
      </Grid>
      <Grid item xs={4}>
                        <p class="text-center mb-0">
                            <img src={imgUrl.menuimg2} class="img-fluid w-145px" onClick={panduanOpen}/>
                        </p>
                        <p class="text-center mb-0 sublinks">Panduan Pengaduan</p>
      <Dialog
        id="panduanModal"
          open={this.state.panduanModal}
          // TransitionComponent={Transition}
          // keepMounted
          onClose={panduanClose}
          maxWidth={"lg"}
      >
        <DialogContent>
          <DialogContentText>
          <div className="modal-body">
          <h2>    
            PANDUAN PENGADUAN 
          </h2>
          <h2>LAPORTBC.ID </h2>

          <p class="pandungsubtitle">DAFTAR SEBAGAI USER/ PENGGUNA</p>
            <Grid container spacing={2}>
              <Grid item xs={1} className="">

              <p className="mt-0">
                                    <ThumbUpIcon className="panduanicon"></ThumbUpIcon>
                                </p>

              </Grid>
              <Grid item xs={11} className="">
              <p class="panduantext">
                      Buka <a href="https://laportbc.id">laportbc.id</a> dan pilih menu
                      <b>‘Pengaduan’</b> pada beranda
                  </p>
              </Grid>
            </Grid>
            <Grid container spacing={2}>
              <Grid item xs={1} className="">

              <p className="mt-0">
                                    <ThumbUpIcon className="panduanicon"></ThumbUpIcon>
                                </p>

              </Grid>
              <Grid item xs={11} className="">
              <p class="panduantext">
                      Pilih <b>‘Daftar Sekarang’</b>
                  </p>
              </Grid>
            </Grid>
            <Grid container spacing={2}>
              <Grid item xs={1} className="">

              <p className="mt-0">
                                    <ThumbUpIcon className="panduanicon"></ThumbUpIcon>
                                </p>

              </Grid>
              <Grid item xs={11} className="">
              <p class="panduantext">
                      Isi form yang ada sesuai dengan data diri Anda
                  </p>
              </Grid>
            </Grid>
            <Grid container spacing={2}>
              <Grid item xs={1} className="">

              <p className="mt-0">
                                    <ThumbUpIcon className="panduanicon"></ThumbUpIcon>
                                </p>

              </Grid>
              <Grid item xs={11} className="">
              <p class="panduantext">
                      Centang kolom <i>I’m not a robot</i>
                  </p>
              </Grid>
            </Grid>
            <Grid container spacing={2}>
              <Grid item xs={1} className="">

              <p className="mt-0">
                                    <ThumbUpIcon className="panduanicon"></ThumbUpIcon>
                                </p>

              </Grid>
              <Grid item xs={11} className="">
              <p class="panduantext">
                      Klk <b>‘DAFTAR’</b>
                  </p>
              </Grid>
            </Grid>
            <Grid container spacing={2}>
              <Grid item xs={12} className="">
                <p>
                    <img src={imgUrl.panduanimg1} class="img-fluid" />
                </p>
              </Grid>
            </Grid>

          <p class="pandungsubtitle">MASUK/ LOG IN</p>
            <Grid container spacing={2}>
              <Grid item xs={1} className="">
              <p className="mt-0">
                <ThumbUpIcon className="panduanicon"></ThumbUpIcon>
              </p>
              </Grid>
              <Grid item xs={11} className="">
              <p class="panduantext">
                      Buka <a href="https://laportbc.id">laportbc.id</a> dan pilih menu
                      <b>‘Pengaduan’</b> pada beranda
                  </p>
              </Grid>
            </Grid>
            <Grid container spacing={2}>
              <Grid item xs={1} className="">
              <p className="mt-0">
                <ThumbUpIcon className="panduanicon"></ThumbUpIcon>
              </p>
              </Grid>
              <Grid item xs={11} className="">
              <p class="panduantext">
                      Isi username dan password Anda
                  </p>
              </Grid>
            </Grid>
            <Grid container spacing={2}>
              <Grid item xs={1} className="">
              <p className="mt-0">
                <ThumbUpIcon className="panduanicon"></ThumbUpIcon>
              </p>
              </Grid>
              <Grid item xs={11} className="">
              <p class="panduantext">
                      Centang kolom <i>I’m not a robot</i>
                  </p>
              </Grid>
            </Grid>
            <Grid container spacing={2}>
              <Grid item xs={1} className="">
              <p className="mt-0">
                <ThumbUpIcon className="panduanicon"></ThumbUpIcon>
              </p>
              </Grid>
              <Grid item xs={11} className="">
              <p class="panduantext">
                      Klk <b>'MASUK'</b>
                  </p>
              </Grid>
            </Grid>
            <Grid container spacing={2}>
              <Grid item xs={12} className="">
                <p>
                    <img src={imgUrl.panduanimg2} class="img-fluid" />
                </p>
              </Grid>
            </Grid>

          <p class="pandungsubtitle">MEMBUAT ADUAN BARU</p>
            <Grid container spacing={2}>
              <Grid item xs={1} className="">
              <p className="mt-0">
                <ThumbUpIcon className="panduanicon"></ThumbUpIcon>
              </p>
              </Grid>
              <Grid item xs={11} className="">
              <p class="panduantext">
                      Pada dashboard user pilih <b>‘Pengaduan Baru’</b>
                  </p>
              </Grid>
            </Grid>
            <Grid container spacing={2}>
              <Grid item xs={1} className="">
              <p className="mt-0">
                <ThumbUpIcon className="panduanicon"></ThumbUpIcon>
              </p>
              </Grid>
              <Grid item xs={11} className="">
              <p class="panduantext">
                      Isi lengkap Formulir pengaduan meliputi: apakah mewakili pengadu/ atas
                      nama pribadi, yang ingin dilaporkan, dan pilih prioritas aduan
                  </p>
              </Grid>
            </Grid>
            <Grid container spacing={2}>
              <Grid item xs={1} className="">
              <p className="mt-0">
                <ThumbUpIcon className="panduanicon"></ThumbUpIcon>
              </p>
              </Grid>
              <Grid item xs={11} className="">
              <p class="panduantext">
                      Jika Anda adalah mewakili pengadu, maka isi informasi terkait: Nama
                      Pasien yang diwakili dan hubungan Anda dengan pasien
                  </p>
              </Grid>
            </Grid>
            <Grid container spacing={2}>
              <Grid item xs={1} className="">
              <p className="mt-0">
                <ThumbUpIcon className="panduanicon"></ThumbUpIcon>
              </p>
              </Grid>
              <Grid item xs={11} className="">
              <p class="panduantext">
                      Lengkapi kolom yang muncul sesuai dengan apa yang ingin Anda laporkan
                  </p>
              </Grid>
            </Grid>
            <Grid container spacing={2}>
              <Grid item xs={1} className="">
              <p className="mt-0">
                <ThumbUpIcon className="panduanicon"></ThumbUpIcon>
              </p>
              </Grid>
              <Grid item xs={11} className="">
              <p class="panduantext">
                      Centang bahwa aduan atau informasi yang diberikan benar atau valid
                  </p>
              </Grid>
            </Grid>
            <Grid container spacing={2}>
              <Grid item xs={1} className="">
              <p className="mt-0">
                <ThumbUpIcon className="panduanicon"></ThumbUpIcon>
              </p>
              </Grid>
              <Grid item xs={11} className="">
              <p class="panduantext">
                      Klik <b>‘Kirim Aduan’</b>
                  </p>
              </Grid>
            </Grid>
            <Grid container spacing={2}>
              <Grid item xs={1} className="">
              <p className="mt-0">
                <ThumbUpIcon className="panduanicon"></ThumbUpIcon>
              </p>
              </Grid>
              <Grid item xs={11} className="">
              <p class="panduantext">
                      Anda akan menerima notifikasi melalui email Anda bahwa pengaduan telah
                      diterima dan akan direspon oleh Admin LaporTBC
                  </p>
              </Grid>
            </Grid>
            <Grid container spacing={2}>
              <Grid item xs={12} className="">
                <p>
                    <img src={imgUrl.panduanimg3} class="img-fluid" />
                </p>
              </Grid>
            </Grid>

          <p class="pandungsubtitle">CEK STATUS ADUAN </p>
            <Grid container spacing={2}>
              <Grid item xs={1} className="">
              <p className="mt-0">
                <ThumbUpIcon className="panduanicon"></ThumbUpIcon>
              </p>
              </Grid>
              <Grid item xs={11} className="">
              <p class="panduantext">
                      Klik <b>‘Filter’</b> pada menu dashboard user untuk memilih Aduan yang ingin dicek.
                  </p>
              </Grid>
            </Grid>
            <Grid container spacing={2}>
              <Grid item xs={1} className="">
              <p className="mt-0">
                <ThumbUpIcon className="panduanicon"></ThumbUpIcon>
              </p>
              </Grid>
              <Grid item xs={11} className="">
              <p class="panduantext">
                      Pilih 'Julul Aduan'untuk melihat status aduan
                  </p>
              </Grid>
            </Grid>
            <Grid container spacing={2} className="ml-50px"> 
              <Grid item xs={1} className="mt-2">
              <p className="mt-0">
                <ThumbUpIcon className="panduanicon"></ThumbUpIcon>
              </p>
              </Grid>
              <Grid item xs={11} className="mt-2">
              <p class="panduantext">
                      Status Terbuka: Sudah di-approve atau dilihat oleh admin
                  </p>
              </Grid>
            </Grid>
            <Grid container spacing={2} className="ml-50px">
              <Grid item xs={1} className="">
              <p className="mt-0">
                <ThumbUpIcon className="panduanicon"></ThumbUpIcon>
              </p>
              </Grid>
              <Grid item xs={11} className="">
              <p class="panduantext">
                      Status Menunggu Respon Pengadu: Perlu jawaban lanjutan pesan yang dikirim admin ke pengguna;
                  </p>
              </Grid>
            </Grid>
            <Grid container spacing={2} className="ml-50px">
              <Grid item xs={1} className="">
              <p className="mt-0">
                <ThumbUpIcon className="panduanicon"></ThumbUpIcon>
              </p>
              </Grid>
              <Grid item xs={11} className="">
              <p class="panduantext">
                      Status Menunggu Respon Admin: Aduan masih dalam status antrian, admin belum merespon;
                  </p>
              </Grid>
            </Grid>
            <Grid container spacing={2} className="ml-50px">
              <Grid item xs={1} className="">
              <p className="mt-0">
                <ThumbUpIcon className="panduanicon"></ThumbUpIcon>
              </p>
              </Grid>
              <Grid item xs={11} className="">
              <p class="panduantext">
                      Status Selesai: Aduan dinyatakan selesai jika pengadu tidak menjawab respon admin paling lambat 3 hari kerja, dan atau pihak pengadu sudah menyatakan bahwa aduan tersebut telah selesai.
                  </p>
              </Grid>
            </Grid>
            <Grid container spacing={2} className="ml-50px">
              <Grid item xs={12} className="">
                <p>
                    <img src={imgUrl.panduanimg4} class="img-fluid" />
                </p>
              </Grid>
            </Grid>

          <p class="pandungsubtitle">TANYA JAWAB(QNA)</p>
            <p class="panduantext mb-4">
              Tanya jawab dilakukan antara admin dan pengadu melalui kolom “Kirim Balasan” selama status tiket belum dinyatakan selesai. Proses ini bertujuan untuk mencari informasi lebih lanjut atas laporan dari pengadu.
            </p>
            <Grid container spacing={2}>
              <Grid item xs={1} className="mt-2">
              <p className="mt-0">
                <ThumbUpIcon className="panduanicon"></ThumbUpIcon>
              </p>
              </Grid>
              <Grid item xs={11} className="mt-2">
              <p class="panduantext">
                      Klik Judul Aduan
                   </p>
              </Grid>
            </Grid>
            <Grid container spacing={2}>
              <Grid item xs={1} className="">
              <p className="mt-0">
                <ThumbUpIcon className="panduanicon"></ThumbUpIcon>
              </p>
              </Grid>
              <Grid item xs={11} className="">
              <p class="panduantext">
                      Baca pertanyaan atau pesan dari admin yang tersedia pada kolom ‘Balasan’
                   </p>
              </Grid>
            </Grid>
            <Grid container spacing={2}>
              <Grid item xs={1} className="">
              <p className="mt-0">
                <ThumbUpIcon className="panduanicon"></ThumbUpIcon>
              </p>
              </Grid>
              <Grid item xs={11} className="">
              <p class="panduantext">
                      Tuliskan balasan pada kolom 'Balasan'
                   </p>
              </Grid>
            </Grid>
            <Grid container spacing={2}>
              <Grid item xs={1} className="">
              <p className="mt-0">
                <ThumbUpIcon className="panduanicon"></ThumbUpIcon>
              </p>
              </Grid>
              <Grid item xs={11} className="">
              <p class="panduantext">
                      Klik <b>‘Kirim Balasan’</b>
                   </p>
              </Grid>
            </Grid>
            <Grid container spacing={2}>
              <Grid item xs={12} className="">
                <p>
                    <img src={imgUrl.panduanimg5} class="img-fluid" />
                </p>
              </Grid>
            </Grid>

            <Grid container spacing={2} className="mt-5">
              <Grid item xs={12} className="">
              <p class="text-center">
                      <a href={docUrl.panduanPdf1} target="_blank" class="linkbtnred pdfbtnred">Unduh Panduan</a>
                  </p>
              </Grid>
            </Grid>
          </div>
          </DialogContentText>
        </DialogContent>
        <Button className="modal-close" onClick={panduanClose}>
          <CloseIcon></CloseIcon>
        </Button>
      </Dialog>
      </Grid>
      <Grid item xs={4}>
        <Link onClick={() => this.goToRegistration()}>
          <p class="text-center mb-0">
            <img src={imgUrl.menuimg3} class="img-fluid w-145px"/>
          </p>
          <p class="text-center mb-0 sublinks">Pendaftaran Pengaduan</p>
        </Link>
      </Grid>
      </Grid>
      </Grid>
      <Grid container spacing={2}>
          <Grid item xs={10} className="mx-auto d-flex pt-5 mt-3">
      <Grid item xs={4}>
                  <Link onClick={()=> this.goToLaporInformation()}>
                    <p class="text-center mb-0">
                        <img src={imgUrl.menuimg4} class="img-fluid w-145px"/>
                    </p>
                    <p class="text-center mb-0 sublinks">Informasi TBC</p>
                  </Link>
                    
      </Grid>
      <Grid item xs={4}>
        <Link onClick={() => this.goToLaporDaftar()}>
          <p class="text-center mb-0">
              <img src={imgUrl.menuimg5} class="img-fluid w-145px"/>
          </p>
          <p class="text-center mb-0 sublinks">Daftar RS Layanan TBC RO</p>
        </Link>
      </Grid>
      <Grid item xs={4}>
        <Link onClick={() => this.goToLaporHotline()}>
          <p class="text-center mb-0">
              <img src={imgUrl.menuimg6} class="img-fluid w-145px"/>
          </p>
          <p class="text-center mb-0 sublinks">Layanan Hotline Kesehatan Mental</p>
        </Link>
      </Grid>
      </Grid>
      </Grid>
      <Grid container spacing={2}>
          <Grid item xs={10} className="mx-auto d-flex pt-5 mt-3 mb-5 pb-5">
      <Grid item xs={12}>
        <Link onClick={() => this.goToLaporParalegal()}>
          <p class="text-center mb-0">
              <img src={imgUrl.menuimg7}
                  class="img-fluid w-145px" />
          </p>
          <p class="text-center mb-0 sublinks">Layanan Bantuan Hukum (Paralegal)</p>
        </Link>
      </Grid>
      </Grid>
      </Grid>
      <Grid container spacing={2}>
          <Grid item xs={10} className="mx-auto d-flex pt-0 mt-0 mb-5 pb-5">
      <Grid item xs={6}>
      <p class="text-center mb-4 btnlinktitle mt-0">Kunjungi</p>
                    <div class="mt-4 pt-4 d-flex align-items-center justify-content-evenly linkbtnredholder">
                        <a href="https://poptbindonesia.org/" target="_blank" class="linkbtnred">POP TB Indonesia</a>
                        <a href="https://tbckomunitas.id/" target="_blank" class="linkbtnred">TBC Komunitas</a>
                    </div>
      </Grid>
      <Grid item xs={6}>
      <p class="text-center mb-4 btnlinktitle mt-0">Feedback</p>
                    <div class="mt-4 pt-4 d-flex align-items-center justify-content-evenly linkbtnredholder">
                        <p class="linkbtnred" onClick={kirimOpen}>Kirim Umpan Balik</p>
                    </div>
          <Dialog
            id="feedbackModal"
            open={this.state.kirimUmpanModal}
            onClose={kirimClose}
            maxWidth={"lg"}
          >
            <DialogContent className="modal-body">
              <DialogContentText>
                <div >
                  <h2>Formulir Umpan Balik </h2>
                  <form>
                      <div class="mb-3">
                          <label for="exampleInputEmail1" class="form-label">Nama
                              <span class="requiredtext">(Required)</span>
                          </label>
                      </div>
                      <div class="mb-3">
                          {/* <input type="text" class="form-control" id="exampleInputEmail1"
                              aria-describedby="emailHelp" placeholder="Nama Anda"/> */}
                          <TextField className="form-control" id="exampleInputEmail1" placeholder="Nama Anda"/>
                      </div>
                      <div class="mb-3">
                          <label for="exampleInputPassword1" class="form-label">Email
                              <span class="requiredtext">(Required)</span>
                          </label>
                      </div>
                      <div class="mb-3">
                          {/* <input type="text" class="form-control" id="exampleInputPassword1"
                              placeholder="Email Anda"/> */}
                          <TextField className="form-control" id="exampleInputPassword1" placeholder="Email Anda"/>
                      </div>
                      <div class="mb-0">
                          <label class="form-label" for="exampleCheck1">Kritik/Saran untuk
                              <span class="requiredtext">(Required)</span>
                          </label>
                      </div>
                      <div class="form-check mt-2">
                          {/* <input class="form-check-input" type="radio" name="flexRadioDefault"
                              id="flexRadioDefault1"/>
                          <label class="form-check-label" for="flexRadioDefault1">
                              Penggunaan Aplikasi
                          </label> */}
                          <RadioGroup>
                            <FormControlLabel value="Penggunaan Aplikasi" label="Penggunaan Aplikasi" control={<Radio/>}/>
                          </RadioGroup>
                      </div>
                      <div class="form-check">
                          {/* <input class="form-check-input" type="radio" name="flexRadioDefault"
                              id="flexRadioDefault2" checked/>
                          <label class="form-check-label" for="flexRadioDefault2">
                              Pengaduan
                          </label> */}
                          <RadioGroup>
                            <FormControlLabel value="Pengaduan" label="Pengaduan" control={<Radio/>}/>
                          </RadioGroup>
                      </div>
                      <div class="form-check">
                          {/* <input class="form-check-input" type="radio" name="flexRadioDefault"
                              id="flexRadioDefault3" checked/>
                          <label class="form-check-label" for="flexRadioDefault3">
                              Pertanyaan
                          </label> */}
                          <RadioGroup>
                            <FormControlLabel value="Pertanyaan" label="Pertanyaan" control={<Radio/>}/>
                          </RadioGroup>
                      </div>
                      <div class="mb-3">
                          <label for="exampleFormControlTextarea1" class="form-label">
                              Jelaskan Kritik/Saran Anda
                              <span class="requiredtext">(Required)</span>
                          </label>
                      </div>
                      <div class="mb-3">
                          {/* <textarea class="form-control" id="exampleFormControlTextarea1"
                              rows="10"></textarea> */}
                          <TextareaAutosize maxRows={10} minRows={10}/>
                      </div>
                      <button type="submit"
                          class="btn btn-primary mt-3 mb-4 btn-redsubmit">Kirim</button>
                  </form>
                </div>
              </DialogContentText>
            </DialogContent>
            <Button className="modal-close" onClick={kirimClose}>
              <CloseIcon></CloseIcon>
            </Button>
          </Dialog>
      </Grid>
      </Grid>
      </Grid>
      <Grid container spacing={2}>
          <Grid item xs={10} className="d-flex mx-auto pt-0 mt-0 mb-0">
      <Grid item xs={12}>
      <p class="text-center mb-0 btnlinktitle">Tata Cara<br/>
                        Menyampaikan Pengaduan</p>
      </Grid>
      </Grid>
      </Grid>
      <Grid container spacing={2}>
          <Grid item xs={10} className="mx-auto d-flex pt-5 mt-0">
      <Grid item xs={4}>
      <p class="text-center">
                            <img src={imgUrl.regimg1} class="img-fluid w-170px"/>
                        </p>
                        <p class="complaintbtntitle">Registrasi</p>
                        <p class="complaintbtnsubtitle">Lakukan pendaftaran, simpan username dan password untuk dapat
                            masuk ke akun pengaduan </p>
      </Grid>
      <Grid item xs={4}>
      <p class="text-center">
                            <img src={imgUrl.regimg2} class="img-fluid w-170px"/>
                        </p>
                        <p class="complaintbtntitle">Registrasi Sukses</p>
                        <p class="complaintbtnsubtitle">Informasi akan terbaca setelah pendaftaran sukses, klik "masuk"
                            untuk masuk ke pengaduan</p>
      </Grid>
      <Grid item xs={4}>
      <p class="text-center">
                            <img src={imgUrl.regimg3} class="img-fluid w-170px"/>
                        </p>
                        <p class="complaintbtntitle">Masuk</p>
                        <p class="complaintbtnsubtitle">Log in menggunakan username dan password yang sudah dibuat saat
                            pendaftaran </p>
      </Grid>
      </Grid>
      </Grid>
      <Grid container spacing={2}>
          <Grid item xs={10} className="mx-auto d-flex pt-5 mt-3 justify-content-center">
      <Grid item xs={4}>
      <p class="text-center">
                            <img src={imgUrl.regimg4} class="img-fluid w-170px"/>
                        </p>
                        <p class="complaintbtntitle">Isi Form </p>
                        <p class="complaintbtnsubtitle">Klik menu "Pengaduan Baru", lalu isi lengkap form pengaduan dan
                            sertakan bukti pendukung lainnya
                        </p>
                       
      </Grid>
      <Grid item xs={4}>
      <p class="text-center">
                            <img src={imgUrl.regimg5} class="img-fluid w-170px"/>
                        </p>
                        <p class="complaintbtntitle">Pantau Aduan </p>
                        <p class="complaintbtnsubtitle">Lihat status aduan melalui menu "Pengaduan"</p>
      </Grid>
      </Grid>
      </Grid>
      <Grid container spacing={2}>
          <Grid item xs={10} className="row d-flex justify-content-center mt-5 mb-3 mx-auto">
      <Grid item xs={12}>
      <p class="footertext">ⓒ 2022 POP TB Indonesia. All Rights Reserved</p>
      </Grid>
      </Grid>
      </Grid>
      {/* <Dialog
        open={this.state.dialogOpen}
        // TransitionComponent={Transition}
        // keepMounted
        onClose={tentangClose}
      >
        <DialogContent>
          <DialogContentText>
            Hello
          </DialogContentText>
        </DialogContent>
      </Dialog> */}
      {/* <div class="col-lg-10 mx-auto pt-5 mt-5 mb-0">
            <div class="row d-flex">
                <div class="col-lg-12">
                    
                </div>
            </div>
            <div class="row d-flex">
                <div class="col-lg-4 col-md-4">
                    <div class="mt-4">
                        
                    </div>
                </div>
                <div class="col-lg-4 col-md-4">
                    <div class="mt-4">
                        
                    </div>
                </div>
                <div class="col-lg-4 col-md-4">
                    <div class="mt-4">
                        
                    </div>
                </div>
            </div>
            <div class="row d-flex justify-content-center mt-4 mb-5">

                <div class="col-lg-4 col-md-4">
                    <div class="mt-4">
                        
                    </div>
                </div>
                <div class="col-lg-4 col-md-4">
                    <div class="mt-4">
                        
                    </div>
                </div>
            </div>
            <div class="row d-flex justify-content-center mt-5 mb-3">


                <div class="col-lg-12">
                    <div class="">

                        

                    </div>
                </div>
            </div>
        </div>
        <div class="col-lg-10 mx-auto pt-4">
            <div class="row d-flex">

                <div class="col-lg-4 col-md-4 col-4">
                    
                    {/* <div class="modal fade" id="tentangModal" tabindex="-1" aria-labelledby="tentangModalLabel"
                        aria-hidden="true">
                        <div class="modal-dialog modal-dialog-centered  modal-xl">
                            <div class="modal-content">

                                <div class="modal-body">
                                    <button type="button" class="btn-close bgimg-none" data-bs-dismiss="modal"
                                        aria-label="Close">
                                        <i class="fa-solid fa-xmark"></i>
                                    </button>
                                    <h2>
                                        Laportbc.id adalah aplikasi berbasis website yang bertujuan sebagai media
                                        kampanye “ketahui hakmu” bagi para pasien dan penyintas TBC, pemberdayaan
                                        pasien/penyintas TBC dan komunitas agar dapat mengakses pengetahuan seputar TBC,
                                        dan mendorong perubahan ke arah yang lebih baik atas situasi yang dialaminya
                                        dengan mengangkat sebuah aduan, serta sebagai umpan balik dari pasien/ penyintas
                                        atau komunitas untuk perbaikan layanan.
                                    </h2>
                                    <h2>
                                        Selanjutnya hal tersebut akan dipantau serta ditindak-lanjuti oleh tim. Aplikasi
                                        ini terus melakukan pembenahan dan memungkinkan menerima masukan dari seluruh
                                        pihak agar Community-based Monitoring and Feedback Mechanism (CBMF) dapat
                                        berjalan dengan lebih baik.​

                                    </h2>
                                    <div class="row">
                                        <div class="col-lg-4">
                                            <p class="text-center">
                                                <img src="img/logo-pop-tb-transparent.png" class="img-fluid" />
                                            </p>
                                        </div>
                                        <div class="col-lg-8">
                                            <p class="headingtitle">Hubungi Kami </p>
                                            <div class="row">
                                                <div class="col-lg-1 text-center">
                                                    <p>
                                                        <i class="fa-solid fa-location-dot contacticon"></i>
                                                    </p>
                                                </div>
                                                <div class="col-lg-11">
                                                    <p class="contactdetails">Jl. Sepat Buntu No.1, RW.2, Kebagusan,
                                                        Kec. Ps. Minggu, Kota<br/> Jakarta Selatan, DKI Jakarta 12520
                                                    </p>
                                                </div>
                                            </div>
                                            <div class="row">
                                                <div class="col-lg-1 text-center">
                                                    <p>
                                                        <i class="fa-solid fa-phone contacticon"></i>
                                                    </p>
                                                </div>
                                                <div class="col-lg-11">
                                                    <p class="contactdetails">0812-1010-0933
                                                        <br/> 0812-2363-6375
                                                    </p>
                                                </div>
                                            </div>
                                            <div class="row">
                                                <div class="col-lg-1 text-center">
                                                    <p>
                                                        <i class="fa-solid fa-envelope contacticon"></i>
                                                    </p>
                                                </div>
                                                <div class="col-lg-11">
                                                    <p class="contactdetails">info@poptbindonesia.org
                                                        <br/> poptbindonesia@gmail.com

                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                            </div>
                        </div>
                    </div> */}
                {/* </div>
                <div class="col-lg-4 col-md-4 col-4"> */}
                    
                    {/* <div class="modal fade" id="panduanModal" tabindex="-1" aria-labelledby="panduanModalLabel"
                        aria-hidden="true">
                        <div class="modal-dialog modal-dialog-centered  modal-xl">
                            <div class="modal-content">
                                <button type="button" class="btn-close bgimg-none" data-bs-dismiss="modal"
                                aria-label="Close">
                                <i class="fa-solid fa-xmark"></i>
                            </button>
                                <div class="modal-body">
                                  
                                    <h2>
                                        PANDUAN PENGADUAN
                                        LAPORTBC.ID
                                    </h2>
                                    <p class="pandungsubtitle">DAFTAR SEBAGAI USER/ PENGGUNA</p>
                                    <div class="row">
                                        <div class="col-lg-1">
                                            <p class="text-center">
                                                <i class="fa-solid fa-thumbs-up panduanicon"></i>
                                            </p>
                                        </div>
                                        <div class="col-lg-11">
                                            <p class="panduantext">
                                                Buka <a href="https://laportbc.id">laportbc.id</a> dan pilih menu
                                                <b>‘Pengaduan’</b> pada beranda
                                            </p>
                                        </div>
                                    </div>
                                    <div class="row">
                                        <div class="col-lg-1">
                                            <p class="text-center">
                                                <i class="fa-solid fa-thumbs-up panduanicon"></i>
                                            </p>
                                        </div>
                                        <div class="col-lg-11">
                                            <p class="panduantext">
                                                Pilih <b>‘Daftar Sekarang’</b>
                                            </p>

                                        </div>
                                    </div>
                                    <div class="row">
                                        <div class="col-lg-1">
                                            <p class="text-center">
                                                <i class="fa-solid fa-thumbs-up panduanicon"></i>
                                            </p>
                                        </div>
                                        <div class="col-lg-11">
                                            <p class="panduantext">
                                                Isi form yang ada sesuai dengan data diri Anda
                                            </p>

                                        </div>
                                    </div>
                                    <div class="row">
                                        <div class="col-lg-1">
                                            <p class="text-center">
                                                <i class="fa-solid fa-thumbs-up panduanicon"></i>
                                            </p>
                                        </div>
                                        <div class="col-lg-11">
                                            <p class="panduantext">
                                                Centang kolom <i>I’m not a robot</i>

                                            </p>

                                        </div>
                                    </div>

                                    <div class="row">
                                        <div class="col-lg-1">
                                            <p class="text-center">
                                                <i class="fa-solid fa-thumbs-up panduanicon"></i>
                                            </p>
                                        </div>
                                        <div class="col-lg-11">
                                            <p class="panduantext">
                                                Klk <b>‘DAFTAR’</b>

                                            </p>

                                        </div>
                                    </div>
                                    <div class="row">
                                        <div class="col-lg-12">
                                            <p>
                                                <img src="img/Daftar-sebagai-user.png" class="img-fluid" />
                                            </p>
                                        </div>
                                    </div>
                                    <p class="pandungsubtitle">MASUK/ LOG IN
                                    </p>
                                    <div class="row">
                                        <div class="col-lg-1">
                                            <p class="text-center">
                                                <i class="fa-solid fa-thumbs-up panduanicon"></i>
                                            </p>
                                        </div>
                                        <div class="col-lg-11">
                                            <p class="panduantext">
                                                Buka <a href="https://laportbc.id">laportbc.id</a> dan pilih menu
                                                <b>‘Pengaduan’</b> pada beranda
                                            </p>
                                        </div>
                                    </div>
                                    <div class="row">
                                        <div class="col-lg-1">
                                            <p class="text-center">
                                                <i class="fa-solid fa-thumbs-up panduanicon"></i>
                                            </p>
                                        </div>
                                        <div class="col-lg-11">
                                            <p class="panduantext">
                                                Isi username dan password Anda


                                            </p>

                                        </div>
                                    </div>

                                    <div class="row">
                                        <div class="col-lg-1">
                                            <p class="text-center">
                                                <i class="fa-solid fa-thumbs-up panduanicon"></i>
                                            </p>
                                        </div>
                                        <div class="col-lg-11">
                                            <p class="panduantext">
                                                Centang kolom <i>I’m not a robot</i>

                                            </p>

                                        </div>
                                    </div>

                                    <div class="row">
                                        <div class="col-lg-1">
                                            <p class="text-center">
                                                <i class="fa-solid fa-thumbs-up panduanicon"></i>
                                            </p>
                                        </div>
                                        <div class="col-lg-11">
                                            <p class="panduantext">
                                                Klk <b>'MASUK'</b>

                                            </p>

                                        </div>
                                    </div>
                                    <div class="row">
                                        <div class="col-lg-12">
                                            <p>
                                                <img src="img/Masuk.png" class="img-fluid" />
                                            </p>
                                        </div>
                                    </div>

                                    <p class="pandungsubtitle">MEMBUAT ADUAN BARU

                                    </p>
                                    <div class="row">
                                        <div class="col-lg-1">
                                            <p class="text-center">
                                                <i class="fa-solid fa-thumbs-up panduanicon"></i>
                                            </p>
                                        </div>
                                        <div class="col-lg-11">
                                            <p class="panduantext">

                                                Pada dashboard user pilih <b>‘Pengaduan Baru’</b>


                                            </p>
                                        </div>
                                    </div>
                                    <div class="row">
                                        <div class="col-lg-1">
                                            <p class="text-center">
                                                <i class="fa-solid fa-thumbs-up panduanicon"></i>
                                            </p>
                                        </div>
                                        <div class="col-lg-11">
                                            <p class="panduantext">
                                                Isi lengkap Formulir pengaduan meliputi: apakah mewakili pengadu/ atas
                                                nama pribadi, yang ingin dilaporkan, dan pilih prioritas aduan
                                            </p>

                                        </div>
                                    </div>

                                    <div class="row">
                                        <div class="col-lg-1">
                                            <p class="text-center">
                                                <i class="fa-solid fa-thumbs-up panduanicon"></i>
                                            </p>
                                        </div>
                                        <div class="col-lg-11">
                                            <p class="panduantext">
                                                Jika Anda adalah mewakili pengadu, maka isi informasi terkait: Nama
                                                Pasien yang diwakili dan hubungan Anda dengan pasien
                                            </p>

                                        </div>
                                    </div>

                                    <div class="row">
                                        <div class="col-lg-1">
                                            <p class="text-center">
                                                <i class="fa-solid fa-thumbs-up panduanicon"></i>
                                            </p>
                                        </div>
                                        <div class="col-lg-11">
                                            <p class="panduantext">
                                                Lengkapi kolom yang muncul sesuai dengan apa yang ingin Anda laporkan
                                            </p>

                                        </div>
                                    </div>
                                    <div class="row">
                                        <div class="col-lg-1">
                                            <p class="text-center">
                                                <i class="fa-solid fa-thumbs-up panduanicon"></i>
                                            </p>
                                        </div>
                                        <div class="col-lg-11">
                                            <p class="panduantext">
                                                Centang bahwa aduan atau informasi yang diberikan benar atau valid
                                            </p>

                                        </div>
                                    </div>
                                    <div class="row">
                                        <div class="col-lg-1">
                                            <p class="text-center">
                                                <i class="fa-solid fa-thumbs-up panduanicon"></i>
                                            </p>
                                        </div>
                                        <div class="col-lg-11">
                                            <p class="panduantext">
                                                Klik <b>‘Kirim Aduan’</b>
                                            </p>

                                        </div>
                                    </div>
                                    <div class="row">
                                        <div class="col-lg-1">
                                            <p class="text-center">
                                                <i class="fa-solid fa-thumbs-up panduanicon"></i>
                                            </p>
                                        </div>
                                        <div class="col-lg-11">
                                            <p class="panduantext">
                                                Anda akan menerima notifikasi melalui email Anda bahwa pengaduan telah
                                                diterima dan akan direspon oleh Admin LaporTBC

                                            </p>

                                        </div>
                                    </div>
                                    <div class="row">
                                        <div class="col-lg-12">
                                            <p>
                                                <img src="img/Tiket-Aduan.png" class="img-fluid" />
                                            </p>
                                        </div>
                                    </div>


                                    <p class="pandungsubtitle">CEK STATUS ADUAN </p>
                                    <div class="row">
                                        <div class="col-lg-1">
                                            <p class="text-center">
                                                <i class="fa-solid fa-thumbs-up panduanicon"></i>
                                            </p>
                                        </div>
                                        <div class="col-lg-11">
                                            <p class="panduantext">
                                                Klik <b>‘Filter’</b> pada menu dashboard user untuk memilih Aduan yang ingin dicek.
                                            </p>
                                        </div>
                                    </div>
                                    <div class="row">
                                        <div class="col-lg-1">
                                            <p class="text-center">
                                                <i class="fa-solid fa-thumbs-up panduanicon"></i>
                                            </p>
                                        </div>
                                        <div class="col-lg-11">
                                            <p class="panduantext">
                                                Pilih 'Julul Aduan'untuk melihat status aduan
                                            </p>

                                        </div>
                                    </div>

                                    <div class="row ml-50px mt-2">
                                        <div class="col-lg-1">
                                            <p class="text-center">
                                                <i class="fa-solid fa-thumbs-up panduanicon"></i>
                                            </p>
                                        </div>
                                        <div class="col-lg-11">
                                            <p class="panduantext">
                                                Status Terbuka: Sudah di-approve atau dilihat oleh admin
                                            </p>

                                        </div>
                                    </div>

                                    <div class="row ml-50px">
                                        <div class="col-lg-1">
                                            <p class="text-center">
                                                <i class="fa-solid fa-thumbs-up panduanicon"></i>
                                            </p>
                                        </div>
                                        <div class="col-lg-11">
                                            <p class="panduantext">
                                                Status Menunggu Respon Pengadu: Perlu jawaban lanjutan pesan yang dikirim admin ke pengguna;
                                            </p>

                                        </div>
                                    </div>
                                    <div class="row ml-50px">
                                        <div class="col-lg-1">
                                            <p class="text-center">
                                                <i class="fa-solid fa-thumbs-up panduanicon"></i>
                                            </p>
                                        </div>
                                        <div class="col-lg-11">
                                            <p class="panduantext">
                                                Status Menunggu Respon Admin: Aduan masih dalam status antrian, admin belum merespon;
                                            </p>

                                        </div>
                                    </div>
                                    <div class="row ml-50px">
                                        <div class="col-lg-1">
                                            <p class="text-center">
                                                <i class="fa-solid fa-thumbs-up panduanicon"></i>
                                            </p>
                                        </div>
                                        <div class="col-lg-11">
                                            <p class="panduantext">
                                                Status Selesai: Aduan dinyatakan selesai jika pengadu tidak menjawab respon admin paling lambat 3 hari kerja, dan atau pihak pengadu sudah menyatakan bahwa aduan tersebut telah selesai.
                                            </p>

                                        </div>
                                    </div>
                                   
                                    <div class="row">
                                        <div class="col-lg-12">
                                            <p>
                                                <img src="img/Cek-Status-Aduan.png" class="img-fluid" />
                                            </p>
                                        </div>
                                    </div>


                                     <p class="pandungsubtitle">TANYA JAWAB(QNA)</p>
                                     <p class="panduantext mb-4">
                                        Tanya jawab dilakukan antara admin dan pengadu melalui kolom “Kirim Balasan” selama status tiket belum dinyatakan selesai. Proses ini bertujuan untuk mencari informasi lebih lanjut atas laporan dari pengadu.

                                    </p>
                                     <div class="row">
                                         <div class="col-lg-1">
                                             <p class="text-center">
                                                 <i class="fa-solid fa-thumbs-up panduanicon"></i>
                                             </p>
                                         </div>
                                         <div class="col-lg-11">
                                             <p class="panduantext">
                                                Klik Judul Aduan
                                             </p>
                                         </div>
                                     </div>
                                     <div class="row">
                                         <div class="col-lg-1">
                                             <p class="text-center">
                                                 <i class="fa-solid fa-thumbs-up panduanicon"></i>
                                             </p>
                                         </div>
                                         <div class="col-lg-11">
                                             <p class="panduantext">
                                                Baca pertanyaan atau pesan dari admin yang tersedia pada kolom ‘Balasan’
                                             </p>
 
                                         </div>
                                     </div>
 
                                     <div class="row">
                                         <div class="col-lg-1">
                                             <p class="text-center">
                                                 <i class="fa-solid fa-thumbs-up panduanicon"></i>
                                             </p>
                                         </div>
                                         <div class="col-lg-11">
                                             <p class="panduantext">
                                                Tuliskan balasan pada kolom 'Balasan'
                                             </p>
 
                                         </div>
                                     </div>
 
                                     <div class="row">
                                         <div class="col-lg-1">
                                             <p class="text-center">
                                                 <i class="fa-solid fa-thumbs-up panduanicon"></i>
                                             </p>
                                         </div>
                                         <div class="col-lg-11">
                                             <p class="panduantext">
                                                Klik <b>‘Kirim Balasan’</b>
                                             </p>
 
                                         </div>
                                     </div>
                                   
                                    
                                    
                                     <div class="row">
                                         <div class="col-lg-12">
                                             <p>
                                                 <img src="img/Tanya-Jawab.png" class="img-fluid" />
                                             </p>
                                         </div>
                                     </div>

                                     <div class="row mt-5">
                                        <div class="col-lg-12 mt-1">
                                            <p class="text-center">
                                                <a href="Panduan-Pengaduan-Lapor-TBC.pdf" target="_blank" class="linkbtnred pdfbtnred">Unduh Panduan</a>
                                            </p>
                                        </div>
                                    </div>


                                </div>

                            </div>
                        </div>
                    </div> */}
                {/* </div>
                <div class="col-lg-4 col-md-4 col-4" onClick={() => this.goToRegistration()}>
                    
                </div>


            </div> */}
        {/* </div>
        <div class="col-lg-10 mx-auto pt-5 mt-3">
            <div class="row d-flex">

                <div class="col-lg-4 col-md-4 col-4">
                    
                </div>
                <div class="col-lg-4 col-md-4 col-4">
                    
                </div>
                <div class="col-lg-4 col-md-4 col-4">
                    
                </div>


            </div>
        </div>
        <div class="col-lg-10 mx-auto pt-5 mt-3 mb-5 pb-5">
            <div class="row d-flex align-items-center justify-content-center">

                <div class="col-lg-12 col-4">
                   
                </div>




            </div>
        </div>
        <div class="col-lg-10 mx-auto pt-5 mt-5 mb-5 pb-5 linkbtnredmaindiv">
            <div class="row d-flex">

                <div class="col-lg-6 col-md-6">
                    

                </div>
                <div class="col-lg-6 col-md-6">
                    

                        {/* <div class="modal fade" id="feedbackModal" tabindex="-1" aria-labelledby="feedbackModalLabel"
                            aria-hidden="true">
                            <div class="modal-dialog modal-dialog-centered  modal-xl">
                                <div class="modal-content">

                                    <div class="modal-body">
                                        <button type="button" class="btn-close bgimg-none" data-bs-dismiss="modal"
                                            aria-label="Close">
                                            <i class="fa-solid fa-xmark"></i>
                                        </button>

                                        <h2>Formulir Umpan Balik </h2>
                                        <form>
                                            <div class="mb-3">
                                                <label for="exampleInputEmail1" class="form-label">Nama
                                                    <span class="requiredtext">(Required)</span>
                                                </label>
                                                <input type="text" class="form-control" id="exampleInputEmail1"
                                                    aria-describedby="emailHelp" placeholder="Nama Anda"/>

                                            </div>
                                            <div class="mb-3">
                                                <label for="exampleInputPassword1" class="form-label">Email
                                                    <span class="requiredtext">(Required)</span>
                                                </label>
                                                <input type="text" class="form-control" id="exampleInputPassword1"
                                                    placeholder="Email Anda"/>
                                            </div>
                                            <div class="mb-0">

                                                <label class="form-label" for="exampleCheck1">Kritik/Saran untuk
                                                    <span class="requiredtext">(Required)</span>
                                                </label>

                                            </div>
                                            <div class="form-check mt-2">
                                                <input class="form-check-input" type="radio" name="flexRadioDefault"
                                                    id="flexRadioDefault1"/>
                                                <label class="form-check-label" for="flexRadioDefault1">
                                                    Penggunaan Aplikasi
                                                </label>
                                            </div>
                                            <div class="form-check">
                                                <input class="form-check-input" type="radio" name="flexRadioDefault"
                                                    id="flexRadioDefault2" checked/>
                                                <label class="form-check-label" for="flexRadioDefault2">
                                                    Pengaduan
                                                </label>
                                            </div>
                                            <div class="form-check">
                                                <input class="form-check-input" type="radio" name="flexRadioDefault"
                                                    id="flexRadioDefault3" checked/>
                                                <label class="form-check-label" for="flexRadioDefault3">
                                                    Pertanyaan
                                                </label>
                                            </div>
                                            <div class="mb-3">
                                                <label for="exampleFormControlTextarea1" class="form-label">
                                                    Jelaskan Kritik/Saran Anda
                                                    <span class="requiredtext">(Required)</span>
                                                </label>
                                                <textarea class="form-control" id="exampleFormControlTextarea1"
                                                    rows="10"></textarea>
                                            </div>
                                            <button type="submit"
                                                class="btn btn-primary mt-3 mb-4 btn-redsubmit">Kirim</button>
                                        </form>
                                    </div>

                                </div>
                            </div>
                        </div> */}
                    {/* </div>

                </div>




            </div> */}
        {/* </div> */}
        
    {/* </div> */} 
    {/* //  </div> */} 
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
    selectedComponentObj: {},
  };
};

// const ThemeKnowYourRights = withTheme(KnowYourRights);
// const FinalThemeKnowYourRights = withStyles(useStyles)(ThemeKnowYourRights);
//const routeSettings = withRouter(Settings);
//export default connect(mapStateToProps, {})(routeSettings);

//let themeSwitcherOnboarding = useThemeSwitcher(Onboarding)
let routeOnboarding = withRouter(Onboarding)
let transonboarding = withTranslation()(routeOnboarding);
export default connect(mapStateToProps, { settemplateID })(transonboarding);

