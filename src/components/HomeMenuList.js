import React from "react";
import { connect } from "react-redux";
import {
  withRouter
} from "react-router-dom";
import Tooltip from "@material-ui/core/Tooltip";
import moment from 'moment';
import * as _ from "lodash";
import List from "@material-ui/core/List";
import ListItem from "@material-ui/core/ListItem";
import ListItemIcon from "@material-ui/core/ListItemIcon";
import ListItemText from "@material-ui/core/ListItemText";
import InfoIcon from '@material-ui/icons/Info';
import Services from "../api/api";
import { withTranslation, Trans } from "react-i18next";
import { Link } from "react-router-dom";
import Zoom from "@material-ui/core/Zoom";
import Loader from "./loaders/loader";
import imgUrl from '../assets/images/imageUrl.js';
import ApiServices from "../api/api";
import {
  setSelectedComponentObject,
  resetSelectedCompnentObject,
  setBottomNavComponentObject,
  setcomponentbgcolor,
  setNotiCounter
} from "../redux/actions/appActions";
import OffileDb from "../config/pouchDB";
import { auth, db } from "../service/firebase"
import "../assets/css/flat.css";
// import SpeechKITT from 'speechkitt';
import swal from "sweetalert";
import Grid from '@material-ui/core/Grid';
import 'react-chat-widget/lib/styles.css';
import AiBot from "../components/Ai/AiBot";
import Forceupdate from "./gettingStarting/Forceupdate";
// import CollectUserCurrentAppVersion from "./gettingStarting/CollectUserCurrentAppVersion";
import { setLsData, getLsData, removeLsData } from "../service/lsencryption";

import { logError } from "../helpers/auth";
import i18next from "i18next";
// const Jarvis = new Artyom();
import MenuIcon from '@material-ui/icons/Menu';
import NotificationsNoneIcon from '@material-ui/icons/NotificationsNone';
import HelpOutlineIcon from '@material-ui/icons/HelpOutline';
import SearchIcon from '@material-ui/icons/Search';
import MicIcon from '@material-ui/icons/Mic';
import ChevronRightIcon from '@material-ui/icons/ChevronRight';
import RemoveIcon from '@material-ui/icons/Remove';
import FavoriteBorderIcon from '@material-ui/icons/FavoriteBorder';
import ChatBubbleOutlineIcon from '@material-ui/icons/ChatBubbleOutline';
import FiberManualRecordIcon from '@material-ui/icons/FiberManualRecord';
import HomeIcon from '@material-ui/icons/Home';
import ChatBubbleOutlineOutlinedIcon from '@material-ui/icons/ChatBubbleOutlineOutlined';
import RoomOutlinedIcon from '@material-ui/icons/RoomOutlined';
import Fab from '@material-ui/core/Fab';
import Bottommenu from '../components/Template/bottommenu';
import Accesstabs from "./Nearme/Accesstabs";
import ChatContainer from './Chat/ChatContainer';
import Bottomnav from "./Layout/Bottomnav";
import Map from "../components/Nearme/Map";
import ChatMenuList from "./Chat/ChatMenuList";
import SearchBar from "material-ui-search-bar";
import WhatsappFunComp from "../components/Template/WhatsappFunComp";
import { gaLogEvent } from "../helpers/analytics";

const checked = false;
var count = 0;

class HomeMenuList extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      isLoading: true,
      open: false,
      checked: false,
      phrases: [],
      triggerWords: [],
      emergencyContactsList: {},
      translationLabel: {},
      QAphrases: [],
      micActive: false,
      botResponse: '',
      showBotText: false,
      menuList: [],
      bglogo: imgUrl.logo,
      botUrl: '',
      showBot: false,
      open: false,
      botInitialized: false,
      surveyList: [],
      serviceDetails: [],
      sectionDetails: [],
      formObj: {},
      surveyLength: 0,
      messageType: '',
      latestdata: [],
      markerType: [],
      checkedArr: [],
      forumList: [],
      searchtxt: '',
      searchres: [],
      nullcont: false,
      infocomp: '',
      rightcomp: '',
      lat: "",
      lng: "",
      provinceregion: '',
      provincedistrict: '',
      hybridComponentList: [],
      componentIdToHide: [],
      serviceVisibilityStatus: true,
      surveyVisibilityStatus: true,
      getInformationVisibilityStatus: true,
      getKnowledgeVisibilityStatus: true,
      nearmeVisibilityStatus: true,
      chatVisibilityStatus: true,
    };
    this.handleClick = this.handleClick.bind(this);
    this.getNearMeTypes = this.getNearMeTypes.bind(this);
    this.loadOfflineMeunList = this.loadOfflineMeunList.bind(this)
    this.getPinContent = this.getPinContent.bind(this)
    this.validateWithMasterList = this.validateWithMasterList.bind(this)
  }

  componentDidMount() {
    setLsData('isWhatsAppBotEnabled', false);
    this.checkIsReported();
    OffileDb.setDatabase();
    this.getTranlation(this.props.langId);
    this.getAppLogos();
    var that = this;
    this.updateFcmId();
    this.getNearMeTypes();
    // setTimeout(function () {
    //   this.setState({ checked: false });
    // }, 0);
    this.props.resetSelectedCompnentObject();
    // if(annyang && getLsData('isGreeted')=="true"){
    //   window.SpeechKITT.hide();
    // }
    this.getAlertCount();
    this.getPinContent();
    this.getChatForumList();
    this.getUserDetail();
    if(getLsData("menuList")){
      this.props.history.push('/layout/services')
    }
  }

  componentDidUpdate(prevProps) {
    if (prevProps.langId != this.props.langId) {
      this.getPinContent()
    }
  }

  validateWithMasterList(result) {
    // compare registrion info with master list for api to show/hide menus
    var regInfo = result?.data?.registrationInfoList?.registrationInfo;
    if (regInfo) {
      var provienceinfo = regInfo.filter(o => o.commonIdentifier === "Province")
      provienceinfo.map(ele => {
        this.setState({
          provinceregion: ele.optionMap[ele.response[0]]
        })
        ele.dependentQuestionsList.map(element => {
          if (element.optionMap[element.response[0]]) {
            this.setState({
              provincedistrict: element.optionMap[element.response[0]]
            })
          }

        })
      })
      var paramsForMasterData = {
        communityId: this.props.communityuid,
      }
      var referenceComponentList = [];
      if (navigator.onLine) {
        ApiServices.getHybridLocationComponent(paramsForMasterData).then((res) => {
          var masterData = [res?.data?.data?.hybridLocationComponentList[0]];
          masterData.map((item) => {
            if (item && item.componentData) {
              item.componentData.map((innerItem) => {
                referenceComponentList.push(innerItem.componentId)
              })
            }
          })
        })
      }
      var params = {
        communityId: this.props.communityuid,
        // provinceName:this.state.provinceregion.trim(),
        // districtName:this.state.provincedistrict.trim()
      }
      if (navigator.onLine) {
        ApiServices.getHybridLocationComponent(params).then((res) => {
          var masterData = [res?.data?.data?.hybridLocationComponentList[0]];
          if (masterData.length > 0 && masterData[0]) {
            var componentIdToHide = [];
            var componentIdToHideMaster = [];
            for (var i = 0; i < masterData.length; i++) {
              if (masterData[i].locationFilters.province.length > 0 && masterData[i].locationFilters.district.length > 0) {
                // check if province and district both availabel in master list
                if (masterData[i].locationFilters.district.findIndex(element => element.includes(this.state.provincedistrict.trim())) != -1) {
                  // show all menu for matched condition
                  this.setState({
                    serviceVisibilityStatus: true,
                    surveyVisibilityStatus: true,
                    getInformationVisibilityStatus: true,
                    getKnowledgeVisibilityStatus: true,
                    nearmeVisibilityStatus: true,
                    chatVisibilityStatus: true,
                  })
                  break;
                } else {
                  var homemenulist = getLsData("menuList");

                  for (var j = 0; j < masterData[i]?.componentData?.length; j++) {
                    homemenulist.map((listItem) => {
                      if (listItem.componentId == masterData[i].componentData[j].componentId) {
                        componentIdToHide.push(masterData[i].componentData[j]?.componentId);
                        listItem.blocked = true;
                      }

                    })
                  }
                  if (masterData[i] && masterData[i].componentData) {
                    masterData[i].componentData.map((inneritem, i) => {
                      var homemenulist = getLsData("menuList");
                      homemenulist.map((listItem) => {
                        if (listItem.componentId == inneritem?.componentId) {
                          componentIdToHide.push(inneritem?.componentId);
                          listItem.blocked = true;
                        }

                      })
                      setLsData("template1MenuList", homemenulist);

                      if (inneritem?.componentId == 51) {
                        this.setState({
                          getInformationVisibilityStatus: false
                        })
                        componentIdToHide.push(inneritem?.componentId);
                      }
                      if (inneritem?.componentId == 28) {
                        this.setState({
                          getKnowledgeVisibilityStatus: false
                        })
                        componentIdToHide.push(inneritem?.componentId);
                      }
                      if (inneritem?.componentId == 22) {
                        this.setState({
                          nearmeVisibilityStatus: false
                        })
                        componentIdToHide.push(inneritem?.componentId);
                      }
                      if (inneritem?.componentId == 25) {
                        this.setState({
                          chatVisibilityStatus: false
                        })
                        componentIdToHide.push(inneritem?.componentId);
                      }
                      if (inneritem?.componentId == 32) {
                        this.setState({
                          surveyVisibilityStatus: false
                        })
                        componentIdToHide.push(inneritem?.componentId);
                      }
                      if (inneritem?.componentId == 29) {
                        this.setState({
                          serviceVisibilityStatus: false
                        })
                        componentIdToHide.push(inneritem?.componentId);
                      }
                    })
                  }
                  // this.setState({
                  //   serviceVisibilityStatus: false,
                  //   surveyVisibilityStatus: true,
                  //   getInformationVisibilityStatus: true,
                  //   getKnowledgeVisibilityStatus: true,
                  //   nearmeVisibilityStatus: true,
                  //   chatVisibilityStatus: true,
                  // })
                  break;
                }
              } else if (masterData[i].locationFilters.province.length > 0) {
                // check if only province availabel in master list
                if (masterData[i].locationFilters.province.findIndex(element => element.includes(this.state.provinceregion)) == 0) {
                  this.setState({
                    serviceVisibilityStatus: true,
                    surveyVisibilityStatus: true,
                    getInformationVisibilityStatus: true,
                    getKnowledgeVisibilityStatus: true,
                    nearmeVisibilityStatus: true,
                    chatVisibilityStatus: true,
                  })
                  break;
                } else {
                  masterData[i].componentData.map((inneritem) => {
                    if (inneritem?.componentId == 51) {
                      this.setState({
                        getInformationVisibilityStatus: false
                      })
                    }
                    if (inneritem?.componentId == 28) {
                      this.setState({
                        getKnowledgeVisibilityStatus: false
                      })
                    }
                    if (inneritem?.componentId == 22) {
                      this.setState({
                        nearmeVisibilityStatus: false
                      })
                    }
                    if (inneritem?.componentId == 25) {
                      this.setState({
                        chatVisibilityStatus: false
                      })
                    }
                    if (inneritem?.componentId == 32) {
                      this.setState({
                        surveyVisibilityStatus: false
                      })
                    }
                    if (inneritem?.componentId == 29) {
                      this.setState({
                        serviceVisibilityStatus: false
                      })
                    }
                  })
                  // this.setState({
                  //   serviceVisibilityStatus: false,
                  //   surveyVisibilityStatus: true,
                  //   getInformationVisibilityStatus: true,
                  //   getKnowledgeVisibilityStatus: true,
                  //   nearmeVisibilityStatus: true,
                  //   chatVisibilityStatus: true,
                  // })
                  break;
                }
              } else {
                this.setState({
                  serviceVisibilityStatus: false,
                  surveyVisibilityStatus: true,
                  getInformationVisibilityStatus: true,
                  getKnowledgeVisibilityStatus: true,
                  nearmeVisibilityStatus: true,
                  chatVisibilityStatus: true,
                })
              }
            }
            var hybridMenuList = {
              serviceVisibilityStatus: this.state.serviceVisibilityStatus,
              surveyVisibilityStatus: this.state.surveyVisibilityStatus,
              getInformationVisibilityStatus: this.state.getInformationVisibilityStatus,
              getKnowledgeVisibilityStatus: this.state.getKnowledgeVisibilityStatus,
              nearmeVisibilityStatus: this.state.nearmeVisibilityStatus,
              chatVisibilityStatus: this.state.chatVisibilityStatus,

            }
            setLsData("componentIdToHide", componentIdToHide);
            this.setState({
              componentIdToHide: componentIdToHide
            })
            setLsData('hybridMenuList', hybridMenuList);
          } else {
            setLsData("referenceComponentList", referenceComponentList);
          }

        })
      }
    } else {
      // Show all menu to guest user
      var componentIdToHide = [];
      var params = {
        communityId: this.props.communityuid,
        // provinceName:this.state.provinceregion.trim(),
        // districtName:this.state.provincedistrict.trim()
      }
      var that = this;
      var componentIdToHideMaster = [];
      if (navigator.onLine) {
        ApiServices.getHybridLocationComponent(params).then((res) => {
          var masterData = [res?.data?.data?.hybridLocationComponentList[0]];
          if (masterData) {
            masterData.map(function (element, index) {
              if (element && element.componentData) {
                element.componentData.map(function (e) {
                  componentIdToHideMaster.push(e.componentId);
                })
              }
              // var homemenulist = getLsData("menuList");
              // for (var j = 0; j < element?.componentData?.length; j++) {
              //   homemenulist.map((listItem) => {
              //     if (listItem.componentId == element.componentData[j].componentId) {
              //       console.log("element.componentData[j]?.componentId", element.componentData[j]?.componentId)
              //       componentIdToHide.push(element.componentData[j]?.componentId);
              //       listItem.blocked = true;
              //     }
              //   })
              //   if(j+1 == element?.componentData?.length){
              //     setLsData("menuList", homemenulist);
              //   }
              // }

              if (index == masterData.length - 1) {
                setLsData("componentIdToHideMaster", componentIdToHideMaster)
                for (var i = 0; i < componentIdToHideMaster.length; i++) {
                  if (componentIdToHideMaster[i] == 51) {
                    that.setState({
                      getInformationVisibilityStatus: false
                    })
                    componentIdToHide.push(componentIdToHideMaster[i]);
                  }
                  if (componentIdToHideMaster[i] == 28) {
                    that.setState({
                      getKnowledgeVisibilityStatus: false
                    })
                    componentIdToHide.push(componentIdToHideMaster[i]);
                  }
                  if (componentIdToHideMaster[i] == 22) {
                    that.setState({
                      nearmeVisibilityStatus: false
                    })
                    componentIdToHide.push(componentIdToHideMaster[i]);
                  }
                  if (componentIdToHideMaster[i] == 25) {
                    that.setState({
                      chatVisibilityStatus: false
                    })
                    componentIdToHide.push(componentIdToHideMaster[i]);
                  }
                  if (componentIdToHideMaster[i] == 32) {
                    that.setState({
                      surveyVisibilityStatus: false
                    })
                    componentIdToHide.push(componentIdToHideMaster[i]);
                  }
                  if (componentIdToHideMaster[i] == 29) {
                    that.setState({
                      serviceVisibilityStatus: false
                    })
                    componentIdToHide.push(componentIdToHideMaster[i]);
                  }
                }
              }
            })
          }

          var hybridMenuList = {
            serviceVisibilityStatus: this.state.serviceVisibilityStatus,
            surveyVisibilityStatus: this.state.surveyVisibilityStatus,
            getInformationVisibilityStatus: this.state.getInformationVisibilityStatus,
            getKnowledgeVisibilityStatus: this.state.getKnowledgeVisibilityStatus,
            nearmeVisibilityStatus: this.state.nearmeVisibilityStatus,
            chatVisibilityStatus: this.state.chatVisibilityStatus,
          }
          setLsData('hybridMenuList', hybridMenuList);
          setLsData("componentIdToHide", componentIdToHide)
        })
      }
    }
  }

  getUserDetail() {
    let that = this;
    let userId = getLsData("obj").userId;
    let params = {
      communityId: that.props.communityuid,
      userId: userId,
    };
    that.setState({ isLoading: true });
    console.log('userId>>', params)
    OffileDb.getData("UserProfileDetails").then(function (result) {
      console.log("UserProfileDetails result>>", result)
      if (result && !result.error) {
        that.setState({
          userProfile: result.data.profile,
          name: getLsData('UserName') ? getLsData('UserName') : (result.data.profile && result.data.profile.nickName),
          value: getLsData('Avataarurl') ? getLsData('Avataarurl') : (result.data.profile && result.data.profile.avtaar),
          profilePic: getLsData('Avataarurl') ? getLsData('Avataarurl') : (result.data.profile && result.data.profile.avtaar),
          isLoading: false
        });
        that.validateWithMasterList(result);

      } else {
        if (navigator.onLine) {
          ApiServices.getUserProfile(params).then((res) => {
            try {
              console.log("UserProfileDetails>>", res);
              if ((res?.data?.status == 200) && res.data?.data) {
                that.setState({
                  userProfile: res.data.data.profile,
                  name: getLsData('UserName') ? getLsData('UserName') : (res.data.data.profile && res.data.data.profile.nickName),
                  value: getLsData('Avataarurl') ? getLsData('Avataarurl') : (res.data.data.profile && res.data.data.profile.avtaar),
                  profilePic: getLsData('Avataarurl') ? getLsData('Avataarurl') : (res.data.data.profile && res.data.data.profile.avtaar),
                });

                // setLsData("regiscomplete",result.data.data.profile.isProfileComplete)
                // OffileDb.setData("ChatUserDetails", res.data.data)
                OffileDb.setData("UserProfileDetails", res.data.data)
                that.validateWithMasterList(res.data);
              }
            } catch (err) {
              console.log("err::", err)
              var errorObj = {
                component: 'HomeMenuList',
                method: 'getUserDetail',
                error: err
              }
              logError(errorObj);
            }
          });
        }
      }
    });
  }

  checkIsReported() {
    if (navigator.onLine) {
      let params = {
        communityId: this.props.communityuid,
        userId: getLsData("obj").userId
      }
      Services.getUserStatus(params).then((res) => {
        try {
          if (res && res.data && res.data.status == 200) {
            console.log("res::", res.data)
            this.setState({
              isblocked: res.data.data.isUserBlocked
            })
            if (res.data.data.isActive == false) {
              this.openDeactivatePopUp();
              var errorObj = {
                component: 'HomeMenuList',
                method: 'checkIsReported',
                error: "User Blocked : UserID : " + getLsData("obj").userId
              }
              console.log("errorObj : ", errorObj)
              logError(errorObj);
            }
          }
        } catch (err) {
          console.log("Error::", err);
          var errorObj = {
            component: 'HomePage',
            method: 'checkIsReported',
            error: err
          }
          logError(errorObj);
        }
      });
    }
  }

  openDeactivatePopUp() {
    const { t } = this.props;
    swal({
      text: t('Your current account has been deactivated please contact admin at contact@duretechnologies.com'),
      icon: "error",
      button: t("Ok"),
    }).then((val) => {
      this.openDeactivatePopUp();
    });
  }

  getChatForumList() {
    let that = this;
    if (navigator.onLine) {
      let params = {
        communityId: that.props.communityuid,
        isactive: true,
      };
      console.log(params)
      OffileDb.getData("ForumChatGroupByCommunityId").then(function (result) {
        console.log("ForumChatGroupByCommunityId result>>", result)
        if (result && !result.error) {
          that.setState({
            forumList: result.data,
          });
        } else {
          Services.getForumChatGroupByCommunityId(params, 'slowinternet').then((res) => {
            try {
              console.log(res)
              if (res && res.data.status == 200) {
                let tempList = res.data.data.map(ele => {
                  return { ...ele, title: ele.groupName }
                })
                that.setState({
                  forumList: tempList
                });
                OffileDb.setData("ForumChatGroupByCommunityId", tempList)
              }
              // that.getChatForumListMsgCount();
            } catch (err) {
              console.log("err::", err)
              var errorObj = {
                component: 'HomeMenuList',
                method: 'getChatForumList',
                error: err
              }
              logError(errorObj);
            }
          }).catch((err) => {
            that.setState({
              forumList: [],
              isLoading: false,
            });
          });;
        }
      });
    } else {
      that.loadOfflineForumChatGroupByCommunityId();
    }
  }

  loadOfflineForumChatGroupByCommunityId() {
    var that = this;
    OffileDb.getData("ForumChatGroupByCommunityId").then(function (result) {
      console.log("ForumChatGroupByCommunityId result>>", result)
      if (!result.status && result.status != 404) {
        that.setState({
          forumList: result.data,
        });
      }
    });
  }

  getAlertCount() {
    var userId = getLsData('obj').userId;
    console.log("getLsData('obj')", getLsData('obj'))
    console.log("userid", userId);
    let { communityuid, chatConfig, location } = { ...this.props };
    let alertroom = `${communityuid}/mobilealert/${userId}`;

    var that = this;
    let now = moment();

    db.ref(alertroom).on("value", (snapshot) => {
      var unreadCount = 0;
      let notificationList = [];
      snapshot.forEach((snap) => {
        let chatNode = snap.val();
        if (chatNode.timestamp) {
          chatNode.daysago = now.diff(chatNode.timestamp, "days")
        }
        if (chatNode.timestamp && chatNode.daysago < 30 && chatNode.read == 0) {
          unreadCount++;
        }
      });
      console.log("unreadCount alert::", unreadCount);
      that.props.setNotiCounter(unreadCount)
    });
    // if admin logged in
    // let adminunreadchatroom = `${communityuid}/discussionboard/adminunreadcount/${getLsData("obj").userId}`;
  }

  handleTooltipClose(e) {
    this.setState({
      open: false
    })
    e.stopPropagation(true)
  };

  handleTooltipOpen(e) {
    this.setState({
      open: true
    })
    e.stopPropagation(true)
  };

  verifyUserResponse(i, str) {
    var that = this;
    str = str.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()'’]/g, "");
    str = str.replace(/\s{2,}/g, " ");
    var res = false;
    var optionObj = {};
    var optionArr = [];
    var lowerCaseOptionArr = [];
    var counter = 0;
    optionObj = that.state.serviceDetails[i].questionnaire[0].optionMap;
    optionArr = Object.values(optionObj);
    for (var ele of optionArr) {
      var temp = ele.toLowerCase();
      temp = temp.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()'’]/g, "");
      temp = temp.replace(/\s{2,}/g, " ");
      lowerCaseOptionArr[counter] = temp;
      counter++;
    }
    res = lowerCaseOptionArr.includes(str);
    console.log("Verify me::", str)
    console.log("Verify me::", lowerCaseOptionArr)
    console.log("Verify me::", res)
    if (lowerCaseOptionArr && lowerCaseOptionArr.length == 0) {
      return true;
    } else {
      return res;
    }
  }

  getOptionValue(i, str) {
    var that = this;
    str = str.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()'’]/g, "");
    str = str.replace(/\s{2,}/g, " ");
    var res = false;
    var optionObj = {};
    var optionArr = [];
    var lowerCaseOptionArr = [];
    var counter = 0;
    optionObj = that.state.serviceDetails[i].questionnaire[0].optionMap;
    optionArr = Object.values(optionObj);
    for (var ele of optionArr) {
      var temp = ele.toLowerCase();
      temp = temp.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()'’]/g, "");
      temp = temp.replace(/\s{2,}/g, " ");
      lowerCaseOptionArr[counter] = temp;
      counter++;
    }
    if (lowerCaseOptionArr && lowerCaseOptionArr.length == 0) {
      return str;
    } else {
      for (var i = 0; i < lowerCaseOptionArr.length; i++) {
        if (str == lowerCaseOptionArr[i]) {
          console.log("test", optionArr[i])
          return ("option_" + (i + 1));
        }
      }
    }
  }

  increaseSurveyCount() {
    let { communityuid } = { ...this.props };
    let channel = `${communityuid}/survey/`;

    let data = {
      timestamp: Date.now(),
      communityid: communityuid,
      userid: getLsData("obj").userId,
      elType: 'survey'
    };

    db.ref(channel).push(data);
  }

  submitApiData(params) {
    const { t } = this.props;
    const { tablist } = this.props;
    var self = this;
    ApiServices.addCaseSetForSurveyUsingPOST(params).then((res) => {
      try {
        if (res.data.status == 200) {
          this.increaseSurveyCount();
          swal({
            text: t("Thank you for your response"),
            icon: "success",
            button: t("Ok"),
          }).then((val) => {
            // if (self.state.inlineForm) {
            //   if (tablist.length == 1) {
            self.props.history.push("/layout");
            //   } else {
            //     self.props.handleChangeIndex(1);
            //   }
            // } else {
            //   self.props.history.push("/layout/survey");
            // }

          });
        }
      } catch (err) {
        console.log("err::", err)
        var errorObj = {
          component: 'HomeMenuList',
          method: 'submitApiData',
          error: err
        }
        logError(errorObj);
      }
    });
  }






  getAppLogos() {
    var that = this
    if (navigator.onLine) {
      OffileDb.getData('applogos').then(function (result) {
        if (!result.status && result.status != 404) {
          let bogo = result.data.brandingDetails.filter(o => o.tagline == "backgroundlogo").map(o => o.icon)[0] || imgUrl.logo;
          that.setState({
            bglogo: bogo,
          });
        }
      });
    }
  }

  updateFcmId() {
    var param = {
      communityId: this.props.communityuid,
      userId: getLsData("obj").userId,
      fcmId: getLsData("fcmToken")
    };

    console.log("updateFcmId>>", param, JSON.stringify(param));
    if (navigator.onLine && param.userId) {
      let usersroom = `${getLsData('CommunityId')}/users/`;
      let userdata = {
        userid: getLsData("obj").userId,
        fcmid: getLsData("fcmToken") || '',
        timestamp: Date.now()
      };
      console.log("fbdata, usersroom", userdata, usersroom)
      let mySearchid = userdata.fcmid;
      db.ref(usersroom).orderByChild('userid').limitToLast(1).equalTo(userdata.userid).once("value", (snap) => {
        console.log("child_added", snap.val());
        if (snap.val()) {
          snap.forEach((mySnap) => {
            let myNode = mySnap.val();
            console.log("myNode", myNode)
            if ((myNode.userid == userdata.userid) && (myNode.fcmid != userdata.fcmid)) {
              //update data
              console.log("update user data")
              db.ref(usersroom).child(mySnap.key).update({ 'fcmid': userdata.fcmid })
            }
          })
        } else {
          //push new user data
          db.ref(usersroom).push(userdata);
        }
      });
      if (param.fcmId) {
        Services.updateFcmId(param).then((data) => {
          console.log("updateFcmId>>", data);
        })
      }
    }
  }



  getMenuList() {
    this.loadOfflineMeunList();
  }

  getMenuApiList() {
    if (navigator.onLine) {
      var that = this;
      var params = {
        communityId: that.props.communityuid,
        componentId: 0,
        roleId: getLsData("obj").roleId
      };
      var options = {
        enableHighAccuracy: true,
        timeout: 5000,
        maximumAge: 0,
      };
      console.log("getLsData", getLsData("obj"))

      console.log("getMenuApiList", params)
      Services.getComponentWiseRoleDetails(params).then((res) => {
        if (res.data.status == 200) {
          let mobileHomeMenu = [...res.data.data.componentList.mobileSections];
          let healthworkerflag = getLsData('healthworkerflag')
          let updatedmobileHomeMenu = [...mobileHomeMenu]
          console.log("mobileHomeMenu1", mobileHomeMenu);
          // if(healthworkerflag) {
          //   updatedmobileHomeMenu = mobileHomeMenu.filter(o => o.name != "Survey")
          // }
          setLsData("menuList", updatedmobileHomeMenu);
          OffileDb.setData("MenuList", updatedmobileHomeMenu);
          this.props.history.push('/layout/services')
         

          this.setState(
            {
              menuList: updatedmobileHomeMenu,
              isLoading: false
            },
            () => {
              this.callTourGuide(updatedmobileHomeMenu)
              this.props.enableSettings(false)
            }
          );
          console.log("updatedmobileHomeMenu", updatedmobileHomeMenu)
          updatedmobileHomeMenu.map((m) => {

            if (m.name == "Get Information") {
              m.childs.map((c) => {

                if (c.path == "getknowledgeable") {
                  this.setState({
                    infocomp: c
                  })
                }
                else if (c.path == "knowyourrights") {
                  this.setState({
                    rightcomp: c
                  })
                }
              })
            }
          })
        }
      });
      navigator.geolocation.getCurrentPosition(
        function (position) {
          that.setState({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            zoom: 13,
          });

          var params = {
            communityId: that.props.communityuid,
            componentId: 0,
            roleId: getLsData("obj").roleId,
            userId: getLsData("obj").userId,
            // latitude: position.coords.latitude,
            // longitude: position.coords.longitude
          };
          console.log("getLsData", getLsData("obj"))

          console.log("getMenuApiList", params);
          Services.getComponentWiseRoleDetails(params).then((res) => {
            if (res.data.status == 200) {
              let mobileHomeMenu = [...res.data.data.componentList.mobileSections];
              let healthworkerflag = getLsData('healthworkerflag')
              console.log("mobileHomeMenu", mobileHomeMenu);
              let updatedmobileHomeMenu = [...mobileHomeMenu]
              // if(healthworkerflag) {
              //   updatedmobileHomeMenu = mobileHomeMenu.filter(o => o.name != "Survey")
              // }
              that.setState(
                {
                  menuList: updatedmobileHomeMenu,
                  isLoading: false
                },
                () => {
                  that.callTourGuide(updatedmobileHomeMenu)
                  that.props.enableSettings(false)
                }
              );
              console.log("updatedmobileHomeMenu", updatedmobileHomeMenu)
              setLsData("menuList", updatedmobileHomeMenu);
              OffileDb.setData("MenuList", updatedmobileHomeMenu);
            }
          });

        },
        function (err) {
          console.log("err", err);
          var params = {
            communityId: that.props.communityuid,
            componentId: 0,
            roleId: getLsData("obj").roleId,
            userId: getLsData("obj").userId,
          };
          console.log("getLsData", getLsData("obj"))

          console.log("getMenuApiList", params);
          Services.getComponentWiseRoleDetails(params).then((res) => {
            if (res.data.status == 200) {
              let mobileHomeMenu = [...res.data.data.componentList.mobileSections];
              let healthworkerflag = getLsData('healthworkerflag')
              let updatedmobileHomeMenu = [...mobileHomeMenu]
              // if(healthworkerflag) {
              //   updatedmobileHomeMenu = mobileHomeMenu.filter(o => o.name != "Survey")
              // }
              that.setState(
                {
                  menuList: updatedmobileHomeMenu,
                  isLoading: false
                },
                () => {
                  that.callTourGuide(updatedmobileHomeMenu)
                  that.props.enableSettings(false)
                }
              );
              console.log("updatedmobileHomeMenu", updatedmobileHomeMenu)
              setLsData("menuList", updatedmobileHomeMenu);
              OffileDb.setData("MenuList", updatedmobileHomeMenu);
            }
          });
        },
        options
      );

    }
  }

  callTourGuide(list) {
    var menuarr = []
    const { templateID } = this.props;
    try {
      list.map((menu) => {
        if (menu.visible) {
          menuarr.push(menu.name)
        } else {
          if (menu.childs) {
            menu.childs.map((submenu) => {
              if (submenu.visible) {
                menuarr.push(submenu.name)
              }
            });
          }
        }
      });
    } catch (err) {
      console.log("err::", err);
      var errorObj = {
        component: 'HomeMenuList',
        method: 'callTourGuide',
        error: err
      }
      logError(errorObj);
    }

    if (templateID == 1) {
      menuarr.push('Settings')
    }

    this.props.setTourGuide(menuarr);
  }

  getTranlation(id) {
    var that = this
    const { t } = this.props;
    var langId = getLsData('langId') != null ? getLsData('langId') : 1;
    this.loadOfflineMeunLabel();
    this.setState({
      isLoading: true
    })
    OffileDb.getData('tranlation-' + langId).then(function (result) {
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
          () => that.getMenuList()
        );

      } else {
        if (navigator.onLine) {
          var params = {
            communityId: that.props.communityuid,
            labelType: 'Mobile',
            languageId: id,
          };
          console.log("getCommunitywiseLabelsparams::", params)
          Services.getCommunitywiseLabels(params).then((res) => {
            if (res.data.status == 200) {
              that.setState(
                {
                  translationLabel: res.data.data.label,
                  isLoading: false
                },
                () => that.getMenuList()
              );
              OffileDb.setData("MenuLabel", res.data.data.label);
              OffileDb.setData("tranlation-" + id, res.data.data)
            }
          });
        }
      }
    });
  }


  loadOfflineMeunList() {
    var that = this;
    OffileDb.getData("MenuList").then(function (result) {
      if (!result.status && result.status != 404) {
        that.setState({
          menuList: result.data,
          isLoading: false
        });
        result.data.map((m) => {

          if (m.name == "Get Information") {
            m.childs.map((c) => {

              if (c.path == "getknowledgeable") {
                that.setState({
                  infocomp: c
                })
              }
              else if (c.path == "knowyourrights") {
                that.setState({
                  rightcomp: c
                })
              }
            })
          }
        })
        setLsData("menuList", result.data);
        that.callTourGuide(result.data)
        that.props.enableSettings(false)
      } else {
        that.getMenuApiList();
      }
    });
  }

  loadOfflineMeunLabel() {
    var that = this;
    OffileDb.getData("MenuLabel").then(function (result) {
      if (!result.status && result.status != 404) {
        that.setState({
          translationLabel: result.data,
        });
        that.getMenuList();
      }
    });
  }

  componentWillUnmount() {
    // this.setState({
    //   menuList: []
    // })
  }

  handleClick = (menuobj, redirectionPage) => {
    const { t } = this.props;
    //setOpen(!open);
    var componentIdToHideMaster = getLsData("componentIdToHideMaster");
    if (!getLsData("regiscomplete")) {
      var showHybridItem = componentIdToHideMaster.filter(function (ele) {
        if (ele == menuobj.state.id) {
          return true
        }
      })
      if (showHybridItem.length > 0) {
        swal({
          title: t("Kindly fill in your profile details"),
          icon: "warning",
          button: t("Ok"),
        }).then((val) => {
          this.props.history.push({
            pathname: "/layout/UserProfile",
            state: {
              redirectionPage: redirectionPage
            }
          });
        });
        return false;
      }
    } else if (menuobj.state.blocked) {
      swal({
        text: t("Apologies! This service is not available at your location at the moment. We would soon extend our services. Thank you. You may use our survey to provide your feedback"),
        icon: "error",
        button: t("Ok"),
      })
      return false;
    }
    if (!navigator.onLine && (menuobj.state.id == 25 || menuobj.state.id == 22)) {
      // swal({
      //   title: t("You are currently offline."),
      //   icon: "error",
      //   button: t("Ok"),
      // })
      setLsData('componentbgcolor', menuobj.state.componentbgcolor)
      if (!navigator.onLine && (menuobj.state.id == 25)) {
        this.props.history.push("/layout/peerchat");
      } else if (!navigator.onLine && (menuobj.state.id == 22)) {
        this.props.history.push("/layout/nearme");
      }
    } else {
      if (window.cordova && menuobj.pathname == "/layout/nearme") {
        var self = this;
        window.CheckGPS.check(function () {
          //GPS is enabled!
          setLsData('componentbgcolor', menuobj.state.componentbgcolor)
          self.props.setcomponentbgcolor(menuobj.state.componentbgcolor)
          self.props.setSelectedComponentObject(menuobj.state);
          self.props.setBottomNavComponentObject(menuobj.state);
          self.props.history.push(menuobj.pathname);
        },
          function () {
            //GPS is disabled!
            swal({
              text: t("Please turn on your location/GPS"),
              icon: "warning",
              button: t("Ok"),
            })
          });
      } else {
        console.log("menuObj", menuobj.pathname)
        if (menuobj.pathname.includes("survey")) {
          setLsData('surveyentered', true)
        } else {
          setLsData('surveyentered', false)
        }
        setLsData('componentbgcolor', menuobj.state.componentbgcolor)
        this.props.setcomponentbgcolor(menuobj.state.componentbgcolor)
        this.props.setSelectedComponentObject(menuobj.state);
        this.props.setBottomNavComponentObject(menuobj.state);
        this.props.history.push(menuobj.pathname);
      }
    }

  };

  mountMenu(menu, menuiconobj) {
    const { templateID } = this.props;
    if (templateID == 1) {
      return this.tempalte1Menu(menu, menuiconobj)
    } if (templateID == 2) {
      return this.tempalte2Menu(menu, menuiconobj)
    }
  }

  getGridLen(count) {
    var that = this;
    let myMenuList = [];
    let menufilter = this.state.menuList.filter(function (e) {
      console.log("healthworkerflag : ", !getLsData('healthworkerflag'))
      if (e.visible && e.isactive && that.state.serviceVisibilityStatus) {
        if (e.path == "inbox" && !(getLsData('healthworkerflag'))) {
          // myMenuList.push(e);
        } else {
          myMenuList.push(e);
        }
      } else if (e.path == "information" && e.childs) {
        e.childs.filter(function (sub) {
          if (sub.visible && sub.isactive && that.state.serviceVisibilityStatus) {
            myMenuList.push(sub);
          }
        })
      }
      return ((e.visible && e.isactive && that.state.serviceVisibilityStatus) || (e.path == "information" && e.childs.filter(function (sub) {
        return sub.visible && sub.isactive
      })))
    });

    menufilter = myMenuList;
    var gridleng = 6;
    console.log("menufilter.length", menufilter)
    if (menufilter.length == 1 || menufilter.length == 2 || menufilter.length == 3) {
      gridleng = 12
    } else if (count == 0 && menufilter.length > 3) {
      gridleng = menufilter.length % 2 == 0 ? 6 : 12;
    }
    return gridleng;
  }

  tempalte1Menu(menu, menuiconobj) {

    var gridleng = this.getGridLen(count)
    const { t } = this.props;
    const { translationLabel } = this.state;
    let menuContent = [];
    if (Object.keys(translationLabel) && !translationLabel || Object.keys(translationLabel).length == 0) {
      return menuContent;
    }
    if (menu.path != "settings") {
      let name = menu.label;
      let calss = menu.label ? (menu.label.split(" ").join("")) : "";
      // if (getLsData('adminobj')) {
      //   if (menu.path != "survey") {
      //     if (menu.layout != null) {
      //       // var spliurtl = menu.icon.split("://")
      //       // let myUrl = spliurtl.length > 1 ? "https://" + spliurtl[1] : "https://" + spliurtl[0];
      //       let menuicon = this.getMenuIcon(menu)
      //       menuContent.push(
      //         <Grid key={Math.floor(Math.random * 100000)} item xs={gridleng}>
      //           <Link
      //             key={menu.componentId}
      //             name={t(name)}
      //             onClick={() =>
      //               this.handleClick({
      //                 pathname: `/layout/${menu.path}`,
      //                 state: {
      //                   name: name,
      //                   id: menu.componentId,
      //                   componentbgcolor: menu.layout.componentbgcolor,
      //                 },
      //               })
      //             }
      //             className={calss}
      //           >
      //             <div className="homepagegrid_bgmenu" >
      //               <p className="zero vertical-align-center">
      //                 {menuicon}
      //               </p>
      //               <p className="zero vertical-align-center">{t(name)}</p>
      //             </div>
      //           </Link>
      //         </Grid >
      //       )
      //       count++;
      //     }
      //   }
      // } else {
      if (menu.layout != null) {
        // var spliurtl = menu.icon.split("://")
        // let myUrl = spliurtl.length > 1 ? "https://" + spliurtl[1] : "https://" + spliurtl[0];
        let menuicon = this.getMenuIcon(menu)
        menuContent.push(
          <Grid key={Math.floor(Math.random * 100000)} item xs={gridleng}>
            <Link
              key={menu.componentId}
              name={t(name)}
              onClick={() =>
                this.handleClick({
                  pathname: `/layout/${menu.path}`,
                  state: {
                    name: name,
                    id: menu.componentId,
                    componentbgcolor: menu.layout.componentbgcolor,
                  },
                })
              }
              className={calss}
            >
              <div className="homepagegrid_bgmenu" >
                <p className="zero vertical-align-center">
                  {menuicon}
                </p>
                <p className="zero vertical-align-center">{t(name)}</p>
              </div>
            </Link>
          </Grid >
        )
        count++;
      }
    }
    // }
    return menuContent;

  }

  tempalte2Menu(menu, menuiconobj) {
    console.log("tempalte2Menu menu", menu)
    var userType = getLsData('obj').userType;
    var gridleng = this.getGridLen(count)
    const { t } = this.props;
    const { translationLabel } = this.state;
    let menuContent = [];
    if (Object.keys(translationLabel) && !translationLabel || Object.keys(translationLabel).length == 0) {
      return menuContent;
    }
    if (menu.path != "settings") {
      let name = menu.label;
      let calss = menu.label ? (menu.label.split(" ").join("")) : "";
      // if (getLsData('adminobj')) {
      //   if (menu.path != "survey") {
      //     if (menu.layout != null) {
      //       // var spliurtl = menu.icon.split("://")
      //       // let myUrl = spliurtl.length > 1 ? "https://" + spliurtl[1] : "https://" + spliurtl[0];
      //       let menuicon = this.getMenuIcon(menu)
      //       menuContent.push(
      //         <Grid key={Math.floor(Math.random * 100000)} item xs={gridleng}>
      //           <Link
      //             key={menu.componentId}
      //             name={t(name)}
      //             onClick={() =>
      //               this.handleClick({
      //                 pathname: `/layout/${menu.path}`,
      //                 state: {
      //                   name: name,
      //                   id: menu.componentId,
      //                   componentbgcolor: menu.layout.componentbgcolor,
      //                 },
      //               })
      //             }
      //             className={calss}
      //           >
      //             <div className="homepagegrid_bgmenu" >
      //               <p className="zero vertical-align-center">
      //                 {menuicon}
      //               </p>
      //               <p className="zero vertical-align-center">{t(name)}</p>
      //             </div>
      //           </Link>
      //         </Grid >
      //       )
      //       count++;
      //     }
      //   }
      // } else {
      if (menu.layout != null) {
        // var spliurtl = menu.icon.split("://")
        // let myUrl = spliurtl.length > 1 ? "https://" + spliurtl[1] : "https://" + spliurtl[0];
        let menuicon = this.getMenuIcon(menu)
        console.log("inbox menu", menu.path);
        if (menu.path == "services" && this.state.serviceVisibilityStatus == false) {
          menu.blocked = true;
        } else if (menu.path == "survey" && this.state.surveyVisibilityStatus == false) {
          menu.blocked = true;
        } else if (menu.path == "getknowledgeable" && this.state.getInformationVisibilityStatus == false) {
          menu.blocked = true;
        } else if (menu.path == "knowyourrights" && this.state.getKnowledgeVisibilityStatus == false) {
          menu.blocked = true;
        } else if (menu.path == "nearme" && this.state.nearmeVisibilityStatus == false) {
          menu.blocked = true;
        } else if (menu.path == "peerchat" && this.state.chatVisibilityStatus == false) {
          menu.blocked = true;
        }
        // show inbox only for the admin and super admin users
        if (menu.path == "inbox" && !(getLsData('healthworkerflag'))) {
          return
        } else {
          menuContent.push(
            <Grid key={Math.floor(Math.random * 100000)} item xs={gridleng} className={((userType == "GuestUser") && menu.blocked) ? '' : menu.blocked ? "disabled" : ''}>
              <Link
                key={menu.componentId}
                name={t(name)}
                onClick={() =>
                  this.handleClick({
                    pathname: `/layout/${menu.path}`,
                    state: {
                      name: name,
                      id: menu.componentId,
                      componentbgcolor: menu.layout?.componentbgcolor,
                      blocked: menu.blocked
                    },
                  })
                }
                className={calss}
              >
                <div className="homepagegrid_bgmenu" >
                  <p className="zero vertical-align-center">
                    {menuicon}
                  </p>
                  <p className="zero vertical-align-center">{t(name)}</p>
                </div>
              </Link>
            </Grid >
          )

        }
        count++;
      }
    }
    // }
    console.log("template2 menu", menuContent)

    return menuContent;

  }

  getMenuIcon(menu) {
    if (menu.className) {
      return <i className={"demo-icon " + menu.className}></i>
    } else if (menu.icon != "") {
      let myUrl = this.getHttpsUrl(menu.icon)
      return <img className="img-fluid" src={myUrl} />
    } else {
      return <InfoIcon />
    }
  }

  getHttpsUrl(iconurl) {
    if (iconurl) {
      var spliurtl = iconurl.split("://")
      let myUrl = null;
      if (spliurtl) {
        myUrl = spliurtl.length > 1 ? "https://" + spliurtl[1] : "https://" + spliurtl[0];
      }
      return myUrl;
    }
  }

  getNearMeTypes() {
    let that = this;
    if (navigator.onLine) {
      var param = {
        communityId: that.props.communityuid,
        isactive: 1,
        languageId: that.props.langId,
        alltypes: false,
      };
      OffileDb.getData("NearmeTypes").then(function (result) {
        console.log("NearmeTypes result>>", result)
        if (result && !result.error) {
          that.setState({
            markerType: result.data,
            checkedArr: getLsData("mapfilters") ? getLsData("mapfilters") : [result.data[0].type]
          })
        } else {
          Services.getNearMeTypes(param, 'slowinternet').then((data) => {
            try {
              if (data && data.data && data.data.data && data.data.data.length > 0) {
                if (!getLsData("mapfilters")) {
                  that.setState({
                    markerType: data.data.data,
                    checkedArr: [data.data.data[0].type]
                  });
                }
                else {
                  that.setState({
                    markerType: data.data.data,
                    checkedArr: getLsData("mapfilters")
                  });
                }
                if (!getLsData("mapfilters")) {
                  setLsData("mapfilters", that.state.checkedArr)
                }
                OffileDb.setData("NearmeTypes", data.data.data)
              }
            } catch (err) {
              console.log("Error::", err);
            }
          });
        }
      });
    } else {
      that.loadOfflineNearmeTypes();
    }
  }


  loadOfflineNearmeTypes() {
    var that = this;
    OffileDb.getData("NearmeTypes").then(function (result) {
      console.log("NearmeTypes result>>", result)
      if (result && !result.error) {
        that.setState({
          markerType: result.data,
          checkedArr: getLsData("mapfilters") ? getLsData("mapfilters") : result.data[0].type
        })
      }
    });
  }

  getPinContent() {
    let { communityuid, chatConfig, location } = { ...this.props };
    var that = this
    let params = {
      communityId: communityuid,
      languageId: this.props.langId,
      limit: 3,
      getIsPinned: true // true for all communities except qa environment
    };
    console.log("getPinnedCmsDatabylimit param", params)
    if (navigator.onLine) {
      ApiServices.getPinnedCmsDatabylimit(params).then((res) => {
        try {
          if (res.data.status == 200) {
            console.log("latestcms", res.data.data)
            this.setState({
              latestdata: res.data.data
            })
            OffileDb.setData("latestcms", res.data.data)
          }
        } catch (err) {
          console.log("err::", err)
          var errorObj = {
            component: 'HomeMenuList',
            method: 'getpincontent',
            error: err
          }
          logError(errorObj);
        }
      });
    } else {
      OffileDb.getData("latestcms").then(function (result) {
        if (result.status || result.status != 404) {
          that.setState({
            latestdata: result.data
          })
        }
      })
    }
  }
  hybridPopup(redirectionPage) {
    const { t } = this.props;
    var userType = getLsData('obj').userType;
    if (userType == "GuestUser") {
      swal({
        text: t("Kindly fill in your profile details"),
        icon: "warning",
        button: t("Ok"),
      }).then((val) => {
        this.props.history.push({
          pathname: "/layout/UserProfile",
          state: {
            redirectionPage: redirectionPage
          }
        });
      });
    } else {
      swal({
        text: t("Apologies! This service is not available at your location at the moment. We would soon extend our services. Thank you."),
        icon: "error",
        button: t("Ok"),
      })
    }
  }
  goToGetConnected() {
    if (!this.state.chatVisibilityStatus) {
      this.hybridPopup("peerchat");
    } else {
      this.props.history.push(`/layout/peerchat`);
    }
  }
  goToGetAccess() {
    if (!this.state.nearmeVisibilityStatus) {
      this.hybridPopup("nearme");
    } else {
      this.props.history.push(`/layout/nearme`);
    }
  }
  goToInbox() {
    this.props.history.push("/layout/inbox");
  }
  goToGetInvolved() {
    if (!this.state.serviceVisibilityStatus) {
      this.hybridPopup('services');
    } else {
      this.props.history.push(`/layout/services`);
    }
  }
  goToSurvey() {
    if (!this.state.surveyVisibilityStatus) {
      this.hybridPopup("survey");
    } else {
      this.props.history.push(`/layout/survey`);
    }
  }
  goToGetInfo() {
    // let menufilter = this.state.menuList.filter(function (e) {
    //   return ( e.path== "information")
    // });
    // let infofilter = menufilter[0].childs.filter((f)=>{
    //   return (f.path=="getknowledgeable")
    // })
    // console.log("menufilter",menufilter,infofilter)
    // this.props.history.push({pathname: `/layout/getknowledgeable`,
    // state: {
    //   id: infofilter[0].componentId,
    // }})
    var cmshistroy = getLsData('cmshistroy');
    console.log("cmshistory", cmshistroy, typeof cmshistroy, cmshistroy == [])
    cmshistroy != null ? cmshistroy.push({
      pathname: '/layout/information',
    }) : cmshistroy = [{
      pathname: '/layout/information',
    }]
    setLsData("cmshistroy", cmshistroy)

    gaLogEvent('Information', '', '');
    let usageData = {
      'userId': getLsData("obj").userId,
      'module': 'Information',
      'submodule': '',
      'communityId': this.props.communityuid
    }
    if (navigator.onLine) {
      Services.saveUsageData(usageData).then((data) => {
        try {
          console.log("UsageData", data);
        } catch (err) {
          console.log("err::", err)
        }
      });
    }

    this.props.history.push({
      pathname: '/layout/information',
    });
    // this.props.history.push('/layout/information')
  }

  handleLatescms(l) {
    if (navigator.onLine) {
      let params = {
        communityId: this.props.communityuid,
        contentId: l.parentId,
        languageId: this.props.langId,
        roleId: getLsData("obj").roleId,
        userId: getLsData("obj").userId,
      };
      console.log(l, params)
      Services.getRoleWiseContent(params, 'slowinternet').then((res) => {
        try {
          if (res.data.status == 200) {
            this.props.history.push({
              pathname: `/layout/infochild/${l.contentId}`,
              state: { content: l, parentid: res.data.data.contentId, parentname: res.data.data.contentName, siblings: res.data.data.childs.filter((t) => t.contentId != l.contentId) }
            });
          }
        } catch (err) {
          console.log("err::", err)
          var errorObj = {
            component: 'HomeMenuList',
            method: 'handleLatescms',
            error: err
          }
          logError(errorObj);
        }
      });
    } else {
      let sib = []
      OffileDb.getData('cmscontentlist' + l.parentId).then(function (result) {
        if (result && result.status != 404) {
          console.log("databaseURL>>", result.data)
          sib = result.data.childs.filter((t) => t.contentId != l.contentId)
        }
      });
      this.props.history.push({
        pathname: `/layout/infochild/${l.contentId}`,
        state: { content: l, parentid: l.parentId, parentname: l.parentName, siblings: sib }
      });
    }
    var cmshistroy = getLsData('cmshistroy');
    console.log("cmshistory", cmshistroy, typeof cmshistroy, cmshistroy == [])
    cmshistroy != null ? cmshistroy.push({
      pathname: '/layout',
      state: "",
    }) : cmshistroy = [{
      pathname: '/layout',
      state: "",
    }]
    setLsData("cmshistroy", cmshistroy)
  }

  searchClicked(txt) {
    if (txt.length == 0) {
      this.setState(
        {
          searchres: [],
          searchtxt: '',
          nullcont: false
        })
    }
    else if (txt.length >= 3) {
      this.setState(
        {
          searchtxt: txt,
        })
      var params = {
        "communityId": this.props.communityuid,
        "languageId": this.props.langId,
        "limit": 5,
        "term": txt
      };
      console.log(params)
      Services.contentSearch(params).then((res) => {
        if (res.status == 200) {
          if (res.data.data.length > 0 || txt.toLowerCase().includes("report") || txt.toLowerCase().includes("chat")) {

            if (txt.toLowerCase().includes("report")) {
              var data = {
                contentId: 0,
                contentList: [{ logo: "Report", title: "Report", shortDesc: "What would you like to report?" }],
                contentName: "Report",
                parentId: 0,
              }
              res.data.data.push(data)
              this.setState(
                {
                  searchres: res.data.data,
                })

            } else if (txt.toLowerCase().includes("chat")) {
              var data = {
                contentId: 0,
                contentList: [{ logo: "Report", title: "Report", shortDesc: "Connect and chat" }],
                contentName: "Chat",
                parentId: 0,
              }
              res.data.data.push(data)
              this.setState(
                {
                  searchres: res.data.data,
                })
            }
            // else if(txt.toLowerCase().includes("ter")){
            //   var data =[{
            //     contentId: 0,
            //     contentList: [{logo: "Report", title: "Report", shortDesc: "Click to visit terms of service"}],
            //     contentName: "Terms of service",
            //     parentId: 0,
            //     }]
            //     var interdata = res.data.data.filter((d)=>d.contentName!="Terms of services")
            //     console.log("onter",interdata)
            //     if(interdata.length>0){
            //     data.push(...interdata)
            //     }
            //     this.setState(
            //       {
            //         searchres:res.data.data,
            //       })
            // }else if(txt.toLowerCase().includes("pri") || txt.toLowerCase().includes("pol")){
            //   var data =[{
            //     contentId: 0,
            //     contentList: [{logo: "Report", title: "Report", shortDesc: "Click to visit privacy policy"}],
            //     contentName: "Privacy Policy",
            //     parentId: 0,
            //     }]
            //     var interdata = res.data.data.filter((d)=>d.contentName!="Privacy Policy")
            //     console.log("onter",interdata)
            //     if(interdata.length>0){
            //       data.push(...interdata)
            //     }
            //     this.setState(
            //       {
            //         searchres:res.data.data,
            //       })
            //   }
            else {
              this.setState(
                {
                  searchres: res.data.data,
                })
            }
          } else {

            this.setState(
              {
                nullcont: true,
              })
          }
        }
      })
    }
  }

  handleSourceClick(e, l) {
    console.log(l.contentList[0].sourceURL.type)
    if (window.cordova && l.contentList[0].sourceURL) {
      window.open(l.contentList[0].sourceURL, '_system');
    }
    e.stopPropagation(true);
  }

  cancelSearch() {
    this.setState(
      {
        searchres: [],
        searchtxt: '',
        nullcont: false
      })
  }

  redirectCMS(s) {
    console.log(s)
    if (s.contentName == "Chat") {
      this.props.history.push({
        pathname: "/layout/peerchat"
      })
    } else if (s.contentName == "Report") {
      this.props.history.push({
        pathname: "/layout/services",
      })
    }
    // else if(s.contentName=="Terms of service"){
    //   this.props.history.push("/layout/tos");
    // }else if(s.contentName=="Privacy Policy"){
    //   this.props.history.push({
    //     pathname:'/layout/tos',
    //     prp:true
    //   })
    // }
    else {
      if (s.contentId == this.state.infocomp.componentId || s.parentId == this.state.infocomp.componentId) {
        this.props.history.push({
          pathname: '/layout/information',
          value: 1
        })
      }
      else if (s.contentId == this.state.rightcomp.componentId || s.parentId == this.state.rightcomp.componentId) {
        this.props.history.push({
          pathname: '/layout/information',
          value: 0
        })
      }
      else {
        var parentid = s.parentId
        var contentid = s.contentId
        console.log(parentid, contentid)
        this.handleLatescms(s)
      }
    }
  }

  render() {
    const { t } = this.props;
    const { templateID } = this.props;
    let list = this.state.menuList;
    let menuiconobj = this.state.menuiconobj;
    var menuContent = [];
    var healthworkerflag = getLsData('healthworkerflag');
    console.log("healthworkerflag", healthworkerflag)
    var userType = getLsData('obj').userType;
    count = 0;
    list.map((menu, i) => {
      // if ((getLsData('adminobj') && menu.path != "peerchat") || (!getLsData('adminobj'))) {
      if (menu.visible && menu.isactive && menu.path != "settings") {
        menuContent.push(this.mountMenu(menu, menuiconobj));
      } else if (menu.path == "information") {
        menu.childs.map((submenu) => {
          if (submenu.visible && submenu.isactive) {
            menuContent.push(this.mountMenu(submenu, menuiconobj));
          }
        });
      }
      // }
    });

    menuContent = menuContent.filter(obj => obj && obj.length > 0);

    var gridleng = menuContent.length == 1 || menuContent.length == 2 ? 12 : 6;
    //var gridleng = menuContent.length%2 == 0 ? 12 : 6;
    let sobj = this.state.menuList.filter(obj => obj.path == "settings")
    let settingicon = imgUrl.settings
    if (sobj && sobj.length > 0) {
      settingicon = sobj[0]['icon'] ? this.getHttpsUrl(sobj[0]['icon']) : imgUrl.settings;

    }

    let inboxVisible = false;
    let inboxObj = this.state.menuList.filter(obj => obj.path == "inbox" && obj.visible);
    if (healthworkerflag && inboxObj && inboxObj.length > 0) {
      inboxVisible = true;
    }
    console.log("template1MenuList", getLsData("template1MenuList"));
    // var template1Menu = getLsData("menuList2");
    // template1Menu.map(function(item){
    //   if(item.path == "nearme" && visible == true){
    //     this.setState({
    //       nearmeVisibilityStatus: true
    //     })
    //   }
    // })
    var that = this;
    if (this.props?.location?.state?.redirectionPage) {
      if (this.props.location.state.redirectionPage == "survey" || this.props.location.state.redirectionPage == "services") {
        console.log("inside scrolling")
        if (document.getElementsByClassName('getinvolvedholder')[0]) {
          document.getElementsByClassName('getinvolvedholder')[0].scrollIntoView({ block: 'end', behavior: 'smooth' });
          setTimeout(function () {
            that.props.location.state.redirectionPage = "";
          }, 1000);
        }
      } else if (this.props.location.state.redirectionPage == "nearme") {
        if (document.getElementsByClassName('getaccessholder')[0]) {
          document.getElementsByClassName('getaccessholder')[0].scrollIntoView({ block: 'end', behavior: 'smooth' });
          setTimeout(function () {
            that.props.location.state.redirectionPage = "";
          }, 1000);
        }
      } else if (this.props.location.state.redirectionPage == "peerchat") {
        if (document.getElementsByClassName('getconnectedholder')[0]) {
          document.getElementsByClassName('getconnectedholder')[0].scrollIntoView({ block: 'end', behavior: 'smooth' });
          setTimeout(function () {
            that.props.location.state.redirectionPage = "";
          }, 1000);
        }
      }
    }

    return (
      <>
       
      </>
    );
  }
}

// export default withTranslation()(HomeMenuList);

const mapStateToProps = (state) => {
  let { storeState } = state;
  return {
    templateID: getLsData('templateID') != null ? getLsData('templateID') : storeState.templateID,
    communityuid: storeState.communityId,
    langId: storeState.langId,
  };
};

const TranslationHomeMenuList = withTranslation()(HomeMenuList);
const FinalHomeMenuList = withRouter(TranslationHomeMenuList);

export default connect(mapStateToProps, {
  setSelectedComponentObject,
  resetSelectedCompnentObject,
  setBottomNavComponentObject,
  setcomponentbgcolor,
  setNotiCounter
})(FinalHomeMenuList);
