import React, { Component } from "react";
import i18next from "i18next";
import Grid from '@material-ui/core/Grid';
import { connect } from "react-redux";
import swal from "sweetalert";
import { withTranslation} from "react-i18next";
import { makeStyles } from "@material-ui/core/styles";
import List from "@material-ui/core/List";
import ListItem from "@material-ui/core/ListItem";
import ListItemIcon from "@material-ui/core/ListItemIcon";
import ListItemText from "@material-ui/core/ListItemText";
import Button from "@material-ui/core/Button";
import Dialog from "@material-ui/core/Dialog";
import DialogActions from "@material-ui/core/DialogActions";
import DialogContent from "@material-ui/core/DialogContent";
import DialogContentText from "@material-ui/core/DialogContentText";
import { withRouter } from "react-router-dom";
import ThemeSwitcher from "../ThemeSwitcher";
import Services from "../../api/api";
import OffileDb from '../../config/pouchDB';
import imgUrl from '../../assets/images/imageUrl';
import Collapse from '@material-ui/core/Collapse';
import ExpandLess from '@material-ui/icons/ExpandLess';
import ExpandMore from '@material-ui/icons/ExpandMore';
import FormControl from "@material-ui/core/FormControl";
import Radio from "@material-ui/core/Radio";
import RadioGroup from "@material-ui/core/RadioGroup";
import FormControlLabel from "@material-ui/core/FormControlLabel";
import InfoIcon from '@material-ui/icons/Info';
import { setLangID, setSelectedComponentObject } from "../../redux/actions/appActions";
import { createStore } from 'redux';
import reducer from '../../redux/reducers/appReducer';
import { gaLogEvent, gaLogScreen } from "../../helpers/analytics";
import { logError} from "../../helpers/auth";
import moment from 'moment';
import {setLsData, getLsData, removeLsData}  from "../../service/lsencryption";
import Divider from '@material-ui/core/Divider';
import DeleteIcon from '@material-ui/icons/Delete';
const store = createStore(reducer);

const useStyles = makeStyles((theme) => ({
  root: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: theme.palette.background.paper,
  },
  nested: {
    paddingLeft: theme.spacing(4),
  },
}));

let InitialUsername = '';
class Settings extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isLoading: false,
      versionIcon: '',
      open: false,
      rcollapseflag: false,
      collapseflag: [false, false, false],
      langlist: [],
      defaultVal: 1,
      Russian: "Russian",
      headerLogo: imgUrl.logo,
      footerLogo: imgUrl.poweredby,
      logovisible: false,
      Kyrgyz: "Kyrgyz",
      English: "English",
      userObj: {},
      adminObj: {},
      appversion: "1.0.0",
      tosEnabled: false,
      rperiod: "",
      reloadlist: ["Daily", "Weekly", "Monthly"],
      menuList:
        getLsData("menuList") != null
          ? getLsData("menuList")
          : [],
    };
    this.handleClose = this.handleClose.bind(this);
    this.handleClickOpen = this.handleClickOpen.bind(this);
    this.resetApp = this.resetApp.bind(this);
    this.changeTheme = this.changeTheme.bind(this);
    this.handleChange = this.handleChange.bind(this);
    this.clearAllData = this.clearAllData.bind(this);
    this.resetPopup = this.resetPopup.bind(this);
  }

  handleChange = (event) => {
    this.setState({ selected: event.target.value });
    this.getTranslationFromApi(event.target.value);
  };

  componentDidMount() {
    let that = this;
    const {templateID} = that.props;
    if(that.props.location.pathname == "/layout/settings" && templateID == 1){
      that.props.history.push("/layout");
    }
    gaLogEvent("Settings", '', '');
    gaLogScreen("Settings");
    OffileDb.setDatabase();
    let userObj = getLsData('obj');
    let adminObj = getLsData('adminobj') != null ? getLsData('adminobj') : {};
    that.setState({ userObj: userObj, adminObj: adminObj, selected: that.props.langId });
    that.getAppVersion()
    that.getAppLogos();
    that.getLangList()
    if (navigator.onLine) {
      that.getTranslation(that.props.langId);
      var contentList = getLsData('contentList');
      if (contentList && contentList.filter(obj => obj.contentId == 74 && obj.isactive).length > 0) {
        that.setState({ tosEnabled: true })
      }
    }
    if (getLsData('rperiod')) {
      that.setState({ rperiod: getLsData('rperiod') })
    }
    else {
      setLsData('rperiod', "Weekly");
      that.setState({ rperiod: getLsData('rperiod') })
    }
    let userId = null;
    console.log("patientobj", getLsData('patientobj'))
    if (getLsData('patientobj') && getLsData('patientobj') != undefined) {
      userId = getLsData('patientobj').id
    } else {
      userId = getLsData("obj").userId
    }
    var param = {
      "communityId": that.props.communityuid,
      "userId": userId
    }
    Services.getUserProfile(param).then((res) => {
      try{
        console.log("getUserProfile>>", res);
        if ((res?.data?.status == 200) && res.data?.data) {
          setLsData("UserName", res.data.data.profile && res.data.data.profile.nickName)
          OffileDb.setData("ChatUserDetails", res.data.data)
          InitialUsername = res.data.data.profile.nickName;
        }
      }catch(err){
        console.log("err::", err)
        var errorObj = {
          component: 'Settings',
          method: 'componentDidMount',
          error: err
        }
        logError(errorObj);
      }
    });
  }

  getLangList() {
    var that = this;
    if (navigator.onLine) {
      OffileDb.getData('langlist').then(function (result) {
        console.log("langlist result>>",result);
        if (!result.status && result.status != 404) {
          that.setState({
            langlist: result.data,
            isLoading: false
          });
        }else{
          var param = {
            communityId: that.props.communityuid,
          };
          Services.getLangList(param,'slowinternet').then((res) => {
            try {
              if (res.data.status == 200) {
                that.setState({
                  langlist: res.data.data
                });
                OffileDb.setData('langlist', res.data.data)
              }
              that.setState({ isLoading: false });
            } catch (err) {
              console.log("Error::", err);
              var errorObj = {
                component: 'Settings',
                method: 'getLangList',
                error: err
              }
              logError(errorObj);
            }
          });
        }
      });
    }else{
      OffileDb.getData('langlist').then(function (result) {
        if (!result.status && result.status != 404) {
          that.setState({
            langlist: result.data,
            isLoading: false
          });
        }
      });
    }  
  }

  getTranslation(id) {
    var that = this;
    var langId = getLsData('langId') != null ? getLsData('langId') : 1;
    if (navigator.onLine) {
      OffileDb.getData('tranlation-' + langId).then(function (result) {
        console.log("translation result>>",result);
        if (!result.status && result.status != 404) {
          let lan = result.data.locale;
          let tran = result.data.label;
          document.getElementsByTagName("body")[0].setAttribute("lag", lan);
          i18next.addResourceBundle(lan, "translations", tran, true, true);
          i18next.changeLanguage(lan);
          setLsData('langId', langId)
  
          that.setState(
            {
              translationLabel: result.data.label,
              isLoading: false
            },
          );
  
        } else {
          if (navigator.onLine) {
            var params = {
              communityId: that.props.communityuid,
              labelType: 'Mobile',
              languageId: id,
            };
            console.log("getCommunitywiseLabelsparams::",params)
            Services.getCommunitywiseLabels(params).then((res) => {
              try {
                if (res.data.status == 200) {
                  let lan = res.data.data.locale;
                  let tran = res.data.data.label;
                  document.getElementsByTagName("body")[0].setAttribute("lag", lan);
                  i18next.addResourceBundle(lan, "translations", tran, true, true);
                  i18next.changeLanguage(lan);
                  setLsData('langId', id)
                  that.props.setLangID(id);
                  OffileDb.setData("tranlation-" + id, res.data.data);
                  // reset bot language as app language changed
                  setLsData('botlanguage', lan);
                }
              } catch (err) {
                console.log("Error::", err);
                var errorObj = {
                  component: 'Settings',
                  method: 'getTranslation',
                  error: err
                }
                logError(errorObj);
              }
            });
          }else {
            that.loadOfflineTrans(id)
          }        
        }
      }); 
    }else {
      that.loadOfflineTrans(id)
    } 
  }

  getTranslationFromApi(id){
    if (navigator.onLine) {
      var params = {
        communityId: this.props.communityuid,
        labelType: 'Mobile',
        languageId: id,
      };
      console.log("getCommunitywiseLabelsparams::",params)
      Services.getCommunitywiseLabels(params).then((res) => {
        try {
          if (res.data.status == 200) {
            let lan = res.data.data.locale;
            let tran = res.data.data.label;
            document.getElementsByTagName("body")[0].setAttribute("lag", lan);
            i18next.addResourceBundle(lan, "translations", tran, true, true);
            i18next.changeLanguage(lan);
            setLsData('langId', id)
            this.props.setLangID(id);
            OffileDb.setData("tranlation-" + id, res.data.data);
            // reset bot language as app language changed
            setLsData('botlanguage', lan);
          }
        } catch (err) {
          console.log("Error::", err);
          var errorObj = {
            component: 'Settings',
            method: 'getTranslationFromApi',
            error: err
          }
          logError(errorObj);
        }
      });
    }else {
      this.loadOfflineTrans(id)
    } 
  }

  getAppLogos() {
    var that = this;
    if (navigator.onLine) {
      OffileDb.getData('applogos').then(function (result) {
        console.log("applogos result",result)
        if (!result.status && result.status != 404) {
          let hlogo = result.data.brandingDetails.filter(o => o.tagline == "headerlogo").map(o => o.icon)[0] || imgUrl.logo;
          let flogo = result.data.brandingDetails.filter(o => o.tagline == "footerlogo").map(o => o.icon)[0] || imgUrl.poweredby;
          let logovisiblee = result.data.isLogoVisible;
          console.log("logovisiblee::",logovisiblee)
          that.setState({
            headerLogo: hlogo,
            footerLogo: flogo,
            logovisible: logovisiblee,
          });
        }else{
          var param = {
            communityId: that.props.communityuid,
          };
          Services.getCommunityBrandingByCommunityId(param).then((res) => {
            try {
              console.log(res)
              if (res.status == 200 && res.data.data && res.data.data.isLogoVisible) {
                let hlogo = res.data.data.brandingDetails.filter(o => o.tagline == "headerlogo").map(o => o.icon)[0] || imgUrl.logo;
                let flogo = res.data.data.brandingDetails.filter(o => o.tagline == "footerlogo").map(o => o.icon)[0] || imgUrl.poweredby;
                let logovisiblee = res.data.data.isLogoVisible;
                console.log("logovisiblee::",logovisiblee)
                that.setState({
                  headerLogo: hlogo,
                  footerLogo: flogo,
                  logovisible: logovisiblee,
                });
                OffileDb.setData('applogos', res.data.data)
              }
            } catch (err) {
              console.log("err::", err)
              var errorObj = {
                component: 'Settings',
                method: 'getAppLogos',
                error: err
              }
              logError(errorObj);
            }
          })
        }
      });
    }else{
      that.loadOfflineAppLogos();
    }
  }
  
  loadOfflineAppLogos(){
    var that = this;
    OffileDb.getData('applogos').then(function (result) {
      console.log("applogos result",result)
      if (!result.status && result.status != 404) {
        let hlogo = result.data.brandingDetails.filter(o => o.tagline == "headerlogo").map(o => o.icon)[0] || imgUrl.logo;
        let flogo = result.data.brandingDetails.filter(o => o.tagline == "footerlogo").map(o => o.icon)[0] || imgUrl.poweredby;
        let logovisiblee = result.data.isLogoVisible;
        console.log("logovisiblee::",logovisiblee)
        that.setState({
          headerLogo: hlogo,
          footerLogo: flogo,
          logovisible: logovisiblee,
        });
      }
    });
  }

  loadOfflineTrans(id) {
    const { t } = this.props;
    var langId = getLsData('langId') != null ? getLsData('langId') : 1;
    setLsData('langId', id)
    OffileDb.getData('tranlation-' + id).then(function (result) {
      if (!result.status && result.status != 404) {
        let lan = result.data.locale;
        let tran = result.data.label;
        document.getElementsByTagName("body")[0].setAttribute("lag", lan);
        i18next.addResourceBundle(lan, "translations", tran, true, true);
        i18next.changeLanguage(lan);
        setLsData('langId', id)
        this.props.setLangID(id);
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

  ListItemLink(props) {
    return <ListItem button component="a" {...props} />;
  }

  handleClose() {
    this.setState({ open: false });
  }

  handleClickOpen() {
    this.setState({ open: true });
  }

  handleSubmenuClick(no) {
    if (no == 0) {
      this.setState({
        collapseflag: {
          [0]: !this.state.collapseflag[0],
          [1]: this.state.collapseflag[1]
        }
      });
    }
    else {
      this.setState({
        collapseflag: {
          [0]: this.state.collapseflag[0],
          [1]: !this.state.collapseflag[1]
        }
      });
    }
  };

  handlereloadsub() {
    this.setState({ rcollapseflag: !this.state.rcollapseflag });
  }

  handleperiodchange = (event) => {
    setLsData('rperiod', event.target.value)
    this.setState({ rperiod: event.target.value });
    this.setreloaddate(event.target.value)
  }

  setreloaddate(time) {
    if (time == "Daily") {
      console.log("time", moment().format("DD-MM-YYYY"))
      setLsData('datacleareddate', moment().add(1, 'd').format("DD-MM-YYYY"));
    } else if (time == "Weekly") {
      console.log("time", moment().add(7, 'd').format("DD-MM-YYYY"))
      setLsData('datacleareddate', moment().add(7, 'd').format("DD-MM-YYYY"));
    } else if (time == "Monthly") {
      console.log("time", moment().add(1, 'M').format("DD-MM-YYYY"))
      setLsData('datacleareddate', moment().add(1, 'M').format("DD-MM-YYYY"));
    }

  }

  resetApp() {
    this.inactiveUser();
    //this.setState({ open: true });
    //this.props.history.push("/");
  }


  onlyResetApp() {   
    var that=this
    OffileDb.getData('surveyOfflineReportList').then(function (result) {
      console.log(result.status)
      if (!result.status && result.status != 404) {
        console.log(true)
        that.resetPopup(true)
      }
      else{
        OffileDb.getData('serviceOfflineReportList').then(function (result) {
          console.log(result.status)
          if (!result.status && result.status != 404) {
            console.log(true)
            that.resetPopup(true)
          }
          else{
            console.log(false)
            that.resetPopup(false)
          }

        })
      }

    })
    OffileDb.deleteDatabse();
  }

resetPopup(check){
  const { t } = this.props; 
  var that=this
  if(check){
    swal({
      text: t("It seems that you have offline data yet to be synced Are you sure you want to reset the app") + "?",
      icon: "warning",
      buttons: {
        Reset: t("Reset"),
        Cancel: t("Cancel")
      }
    }).then((val) => {
      if (val == "Reset") {
        that.clearAllData()
      }
    });
  }
  else{
    that.clearAllData()
  }
}

clearAllData(){
  var currentid = getLsData("templateID");
  var fcmToken = getLsData('fcmToken');
 // auth().signOut();
  OffileDb.deleteDatabse();
  this.clearLocalStorage();
  // this.props.history.push("/Onboarding");
  const myState = store.getState();
  if (myState.communityId) {
    this.props.history.push("/Onboarding");
  } else {
    // this.props.history.push("/CommunityList");
    this.props.history.push("/Onboarding");
  }
}

  clearLocalStorage() {
    var removeKeys = [
      'contentList', 
      'cmshistroy', 
      'currentslideindex',
      'datacleareddate', 
      'parentContentId',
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
      'knowyourrightsparentid',
      'Proximity',
      'GoogleProximity'
    ]
    removeKeys.forEach(obj => {
      removeLsData(obj)
    })
  }

  goToTOS() {
    this.props.history.push("/layout/tos");
  }

  goToUserProfile() {
    this.props.history.push({
      pathname:"/layout/UserProfile",
      state:{
        prevPage:"settings"
      }
    });
  }
  goToUserLogin() {
    this.props.history.push("/layout/userlogin");
  }
  goToEmergencyContacts() {
    this.props.history.push("/layout/EmergencyContacts");
  }

  deleteAccount(){
    let that = this;
    const { t } = that.props;
    let currentid = getLsData("templateID");
    let fcmToken = getLsData("fcmToken")
    swal({
      text: (t("Your user profile and all its data will be deleted") + "\n"  + t("Note: It may take up to a week to delete all data associated with your account") + "\n" + t("Please confirm")),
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
          text: t("Cancel"),
          value: false,
          visible: true,
          className: "",
          closeModal: true,
        }
      }
    }).then((val) => {
      console.log(val)
      if(val){
        if (val == true) {
          console.log("pressed yes")
          var param = {
            communityId: that.props.communityuid,
            isactive: false,
            userId: getLsData("obj").userId,
            deleteAccountFlag: true
          };
          console.log("deleteuser params>>",param)
          try {
            Services.inactiveUser(param).then((res) => {
              OffileDb.deleteDatabse();
              that.clearLocalStorage();
              setLsData('langId', that.props.langId);
              setLsData("templateID", currentid);
              setLsData('fcmToken', fcmToken);       
              that.props.history.push("/Onboarding");
            });
          } catch (err) {
            console.log("Error::", err);
          }
        }
      }
    });
  }

  getAppVersion() {
    var self = this;
    var param = {
      id: this.props.communityuid,
    };
    // Services.getAppVersion(param).then((res) => {
    //   try {
    //     this.setState({ appversion: res.data.data.appVersion });
    //   } catch (err) {
    //     console.log("Error::", err);
    //   }
    // });
    if(window.cordova){
      window.cordova.getAppVersion.getVersionNumber().then(function (version) {
        console.log("version::", version);
        try {
          self.setState({ appversion: version });
        } catch (err) {
          console.log("Error::", err);
        }
      });
    }
  }

  reloadCommunity() {
    const { t } = this.props;
    if(navigator.onLine){
    swal({
      text: t("Community reloaded successfully"),
      icon: "success",
      button: t("Ok"),
    }).then((val) => {
      OffileDb.deleteDatabse();
    });
  }
  else{
    swal({
      text: t("Sorry cannot reload community in offline mode"),
      icon: "warning",
      button: t("Ok"),
    }).then((val) => {
      swal.close();
    });
  }
}

  inactiveUser() {

    var param = {
      communityId: this.props.communityuid,
      isactive: false,
      userId: this.state.userObj.userId,
    };
    var currentid = getLsData("templateID");
    try {
      Services.inactiveUser(param).then((res) => {
        OffileDb.deleteDatabse();
        this.clearLocalStorage()
        //var tempid = currentid == 1 ? "2" : "1";
        setLsData("templateID", currentid);
        this.props.history.push("/Onboarding");
      });
    } catch (err) {
      console.log("Error::", err);
    }
  }

  getSettingMenuList(child) {
    var list = [];
    const { t } = this.props;
    const { templateID } = this.props;
    child.map((menu) => {

      if (menu.visible == true) {
        if (menu.componentId != 37 || (this.state.tosEnabled && menu.componentId == 37)) {
          // var spliurtl = menu.icon.split("://")
          // let myUrl = spliurtl.length > 1 ? "https://" + spliurtl[1] : "https://" + spliurtl[0];
          let menuicon = this.getMenuIcon(menu)
          list.push(


            menu.componentId == 40 || menu.path == "version" ? (
              <ListItem button onClick={() => this.onSettinglinkClick(menu)}>
                <ListItemIcon>
                  {menuicon}
                </ListItemIcon>
                <ListItemText primary={"V: " + this.state.appversion} />
              </ListItem>
            ) : 
            menu.componentId == 855 || menu.path == "rateus" ? (
              <ListItem button onClick={() => this.onSettinglinkClick(menu)}>
                <ListItemIcon>
                  {menuicon}
                </ListItemIcon>
                <ListItemText primary={t("Rate us")} />
              </ListItem>
            ) :
            menu.componentId == 39 || menu.path == "userlogin" ? (
              <ListItem button onClick={() => this.onSettinglinkClick(menu)}>
                <ListItemIcon>
                  {menuicon}
                </ListItemIcon>
                <ListItemText primary={Object.keys(this.state.adminObj) && Object.keys(this.state.adminObj).length != 0 ? t('Logout') : t(menu.name)} />
              </ListItem>
            ) : menu.communityId == 110 || menu.path == "Switchtheme" ? (
              <ThemeSwitcher chnageTheme={this.props.templateID} icon={menuicon} showcontent={true}></ThemeSwitcher>
            ) : menu.communityId == 109 || menu.path.toLocaleLowerCase() == "changelanguage" ? (
              <div  >
                <ListItem button onClick={() => this.handleSubmenuClick(0)}>
                  <ListItemIcon>
                    {menuicon}
                  </ListItemIcon>
                  <ListItemText primary={t('Change Language')} />
                  {this.state.collapseflag[0] ? <ExpandLess /> : <ExpandMore />}
                </ListItem>
                <Collapse in={this.state.collapseflag[0]} timeout="auto" unmountOnExit>
                  <List component="div" disablePadding>
                    <ListItem button>
                      <FormControl component="fieldset" key="1">
                        <RadioGroup name="gender1" value={parseInt(this.state.selected)} >
                          {this.state && this.state.langlist && this.state.langlist.length > 0 && this.state.langlist.map((name) => (
                            <FormControlLabel
                              className="animate__animated animate__zoomIn animate__faster"
                              key={name.languageId}
                              value={name.languageId}
                              control={<Radio />}
                              label={name.languageName}
                              onChange={this.handleChange}
                            />
                          ))}
                        </RadioGroup>
                      </FormControl>
                    </ListItem>
                  </List>
                </Collapse>
              </div>
            ) 
            // : menu.communityId == 107 || menu.path == "reloaddata" ? (
            //   <div>
            //     <ListItem button onClick={() => this.handleSubmenuClick(1)}>
            //       <ListItemIcon>
            //         {menuicon}
            //       </ListItemIcon>
            //       <ListItemText primary={t("Reload data")} />
            //       {this.state.collapseflag[1] ? <ExpandLess /> : <ExpandMore />}
            //     </ListItem>
            //     <Collapse in={this.state.collapseflag[1]} timeout="auto" unmountOnExit>
            //       <List component="div" disablePadding>

            //         <ListItem button onClick={() => this.reloadCommunity()}>
            //           {/* <ListItemIcon>
            //           <i className="demo-icon icon-reset"></i>
            //         </ListItemIcon> */}
            //           <ListItemText primary={t("Reload data now")} />
            //         </ListItem>

            //         <ListItem button onClick={() => this.handlereloadsub()}>
            //           <ListItemText primary={t("Auto Reload frequency")} />
            //           {this.state.rcollapseflag ? <ExpandLess /> : <ExpandMore />}
            //         </ListItem>

            //         <Collapse in={this.state.rcollapseflag} timeout="auto" unmountOnExit >
            //           <List component="div" disablePadding >
            //             <ListItem button>
            //               <FormControl component="fieldset" key="1">
            //                 <RadioGroup name="gender1" value={(this.state.rperiod)} >
            //                   {this.state.reloadlist.length > 0 && this.state.reloadlist.map((name) => (
            //                     <FormControlLabel
            //                       className="animate__animated animate__zoomIn animate__faster"
            //                       key={name}
            //                       value={name}
            //                       control={<Radio />}
            //                       label={name}
            //                       onChange={this.handleperiodchange}
            //                     />
            //                   ))}
            //                 </RadioGroup>
            //               </FormControl>
            //             </ListItem>
            //           </List>
            //         </Collapse>

            //       </List>
            //     </Collapse>

            //   </div>
            // ) 
            : (
              <ListItem button onClick={() => this.onSettinglinkClick(menu)}>
                <ListItemIcon>
                  {menuicon}
                </ListItemIcon>
                <ListItemText primary={t(menu.name)} />
              </ListItem>
            )


          );
        }
      }


    });
    list.push(
      <>
        {/* <ListItem button onClick={() => this.reloadCommunity()}>
          <ListItemIcon>
            <i className="demo-icon icon-reset"></i>
          </ListItemIcon>
          <ListItemText primary={t("Reload data now")} />
        </ListItem>
        <ListItem button onClick={() => this.goToEmergencyContacts()}>
          <ListItemIcon>
            <i className="demo-icon icon-sos"></i>
          </ListItemIcon>
          <ListItemText primary={t("SOS Contact")} />
        </ListItem> */}
        <ListItem button onClick={() => this.deleteAccount()}>
          <ListItemIcon>
            {/* <i className="demo-icon"><DeleteIcon /></i> */}
            <img className="seetingMenuIcons" src={imgUrl.deleteicon} />
          </ListItemIcon>
          <ListItemText primary={t('Delete Account')} />
        </ListItem>
        <ThemeSwitcher chnageTheme={templateID} showcontent={true}></ThemeSwitcher>
      </>
    )
    return list;
  }

  getMenuIcon(menu) {
    if (menu.className) {
      let myUrl = this.getHttpsUrl(menu.icon)
      // return <i className={"demo-icon " + menu.className}></i>
      return <img className="seetingMenuIcons" src={myUrl} />
    } else if (menu.icon != "") {
      let myUrl = this.getHttpsUrl(menu.icon)
      return <img className="seetingMenuIcons" src={myUrl} />
    } else {
      return <InfoIcon />
    }
  }

  getHttpsUrl(iconurl) {
    var spliurtl = iconurl.split("://")
    let myUrl = null;
    if(spliurtl){
      myUrl = spliurtl.length > 1 ? "https://" + spliurtl[1] : "https://" + spliurtl[0];
    }
    return myUrl;
  }



  onSettinglinkClick(menu) {
    if (menu.componentId == 36 || menu.path == "reset") {
      this.onlyResetApp()
    } else if (menu.componentId == 37 || menu.path == "tos") {
      this.goToTOS()
    } else if (menu.componentId == 38 || menu.path == "userprofile") {
      this.goToUserProfile()
    } else if (menu.componentId == 39 || menu.path == "userlogin") {
      if (Object.keys(this.state.adminObj) && Object.keys(this.state.adminObj).length != 0) {
        this.handleAdminLogout()
      } else {
        this.goToUserLogin()
      }
    }
    else if(menu.componentId == 855 || menu.path == "rateus"){
      const { t } = this.props;
      let playstore = menu.playStoreLink;
      let appstore = menu.appStoreLink;
      console.log("playstorelink::",playstore)
      console.log("appstorelink::",appstore)
      if(window.cordova && window.cordova.platformId == "android")
      {
        window.open(playstore, '_system');
      }else if (window.cordova && window.cordova.platformId == "ios")
      {
        window.open(appstore, '_system');
      }   
      else{
        swal({
          title: t("App Installation"),
          text: t("This Feature Available only on app!"),
          icon: "info",
          button: t("Ok"),
        }).then((val) => {
         
        });
      }  
    }
    else if (menu.communityId == 107 || menu.path == "reloaddata") {
      this.reloadCommunity()
    }
    else if (menu.communityId == 108 || menu.path == "soscontact") {
      this.goToEmergencyContacts()
    }
  }

  handleAdminLogout() {
    var self = this;
    OffileDb.deleteDatabse();
    setTimeout(function () {
      removeLsData('adminobj')
      self.setState({ adminObj: {} });
      setLsData('obj', getLsData('tempuserobj'))
      removeLsData('tempuserobj')
      removeLsData('adminobj')
      removeLsData('healthworkerflag')
      self.props.history.push("/layout");
      window.location.reload(true);
    }, 500);
  }

  changeTheme(id) {
    setLsData("templateID", 2);
    //this.props.history.push("/layout2");
    window.location.reload();
  }

  render() {
    const { t } = this.props;
    InitialUsername = this.state.name
    const { templateID } = this.props;
    var Avataarurl = getLsData('Avataarurl') ? getLsData('Avataarurl') : imgUrl.defimg;
    var UserName = getLsData('UserName') ? getLsData('UserName') : InitialUsername;
    var menulist = this.state.menuList.filter(
      (obj) => obj.componentId == 35 || obj.path == "settings"
    );
    if (menulist && menulist.length > 0) {
      var list = this.getSettingMenuList(menulist[0].childs);
    }

    let listforlanguage = this.state.langlist;
    console.log("menu", menulist)
    let value = parseInt(this.state.selected);
    return (
      <div className="gk-page getknowledgeable_page">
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
        <div className={templateID == 1 ? "menulistcontainer" : "gridcontainer text-center getknowledgepagemaindiv"}>
          <List component="nav" className={templateID == 1 ? "leftmenuname" : "settingmenulist"} aria-label="main mailbox folders">
          {
            templateID == 1 ? (
              <Grid container spacing={2} className="gridcontainer leftmenubgorange leftmenuusernameholder">
              <Grid item xs={3} className="profile-icon">
                <img className="" width={40} height={40} src={Avataarurl} />
              </Grid>
              <Grid item xs={9}>
                <p className='leftmenuusername'>{UserName}</p>
              </Grid>
            </Grid>
            ) : ('')
          }
            {menulist && menulist.length > 0 ? (
              list
            ) : (
              <div>
                {/* <ListItem button onClick={() => this.handleClickOpen()}>
                  <ListItemIcon>
                    <AutorenewIcon />
                  </ListItemIcon>
                  <ListItemText primary={t("Reset")} />
                </ListItem>
                <ListItem button onClick={() => this.this.goToTOS()}>
                  <ListItemIcon>
                    <AssignmentTurnedInIcon />
                  </ListItemIcon>
                  <ListItemText primary={t("Terms And Condition")} />
                </ListItem>
                <ListItem button onClick={() => this.goToUserProfile()}>
                  <ListItemIcon>
                    <PersonIcon />
                  </ListItemIcon>
                  <ListItemText primary={t("user Profile")} />
                </ListItem>
                {Object.keys(this.state.adminObj).length != 0 ? (
                  <ListItem button onClick={() => this.handleAdminLogoutOpen()}>
                    <ListItemIcon>
                      <PersonIcon />
                    </ListItemIcon>
                    <ListItemText primary={t("Logout")} />
                  </ListItem>
                ) : (
                  <ListItem button onClick={() => this.goToUserLogin()}>
                    <ListItemIcon>
                      <PersonIcon />
                    </ListItemIcon>
                    <ListItemText primary={t('User Login')} />
                  </ListItem>)
                } */}

              </div>
            )

            }
            {/* <div>
              <ListItem button onClick={() => this.handleSubmenuClick(0)}>
                <ListItemIcon>
                  <i className="demo-icon icon-language"></i>
                </ListItemIcon>
                <ListItemText primary={t('Change language')} />
                {this.state.collapseflag[0] ? <ExpandLess /> : <ExpandMore />}
              </ListItem>
              <Collapse in={this.state.collapseflag[0]} timeout="auto" unmountOnExit>
                <List component="div" disablePadding>
                  <ListItem button>
                    <FormControl component="fieldset" key="1">
                      <RadioGroup name="gender1" value={value} >
                        {listforlanguage.length > 0 && listforlanguage.map((name) => (
                          <FormControlLabel
                            className="animate__animated animate__zoomIn animate__faster"
                            key={name.languageId}
                            value={name.languageId}
                            control={<Radio />}
                            label={name.languageName}
                            onChange={this.handleChange}
                          />
                        ))}
                      </RadioGroup>
                    </FormControl>
                  </ListItem>
                </List>
              </Collapse>
            </div>
            {/* <ThemeSwitcher chnageTheme={templateID} showcontent={true}></ThemeSwitcher> */}
            {/* <ListItem button >
              <ListItemIcon>
                <DesktopWindowsIcon />
              </ListItemIcon>
              <ListItemText primary={"V: " + this.state.appversion} />
            </ListItem> */}
              {/* <ThemeSwitcher chnageTheme={templateID} showcontent={true}></ThemeSwitcher> */}
            {/* {templateID == 1 && <ColorThemeSwitcher chnageTheme={templateID} showcontent={true}></ColorThemeSwitcher>} */}
          </List>
          {/* {templateID == 2 && <Divider />} */}
          {
          templateID == 1 ? (
              // <div>
              // <img className="settingpageimag poweredbyimg hide" src={imgUrl.poweredby} />
              // <p className="powertext">Powered by</p>
              // <img className="settingpageimag poweredbyimg" src={imgUrl.poweredby} />
              // </div>
              <div className='bottomversionholder'>
              <Grid container spacing={2} className="gridcontainer">
              <Grid item xs={12}>
                <p className='appinfoname'>{t('App info ')  + '(' + t('Version') + ': ' + this.state.appversion + ')'}</p>
                <p className='leftmenupowerby'>{t("Powered by")}</p>
                <p className='zero'>
                <img className="" src={imgUrl.durelogo} />
                </p>
                </Grid>
                </Grid>
              </div>
          ) : (          
          <div className="text-center ml-15px mr-15px">
          <img className="settingpageimag poweredbyimg hide" src={imgUrl.poweredby} />
          <p className="text-center mb-0 mt-0 powertext">Powered by Dure Technologies</p>
          </div>
          )
          }
         
          <Dialog
            open={this.state.open}
            onClose={this.handleClose}
            aria-labelledby="alert-dialog-title"
            aria-describedby="alert-dialog-description"
          >
            <DialogContent>
              <DialogContentText id="alert-dialog-description">
                <div>
                  {t("Are you sure you want to reset from the application?")}
                </div>
              </DialogContentText>
            </DialogContent>
            <DialogActions>
              <Button onClick={this.handleClose} color="primary">
                {t("No")}
              </Button>
              <Button color="primary" autoFocus onClick={() => this.resetApp()}>
                {t("Yes")}
              </Button>
            </DialogActions>
          </Dialog>
        </div>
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
    selectedComponentObj: {},
  };
};

// const ThemeKnowYourRights = withTheme(KnowYourRights);
// const FinalThemeKnowYourRights = withStyles(useStyles)(ThemeKnowYourRights);
const transSettings = withTranslation()(Settings);
const routeSettings = withRouter(transSettings);
export default connect(mapStateToProps, { setLangID, setSelectedComponentObject })(routeSettings);
