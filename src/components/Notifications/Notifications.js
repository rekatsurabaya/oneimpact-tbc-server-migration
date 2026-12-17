import React, { Component } from "react";
import { withTranslation} from "react-i18next";
import {withRouter} from "react-router-dom";
import {withTheme,} from "@material-ui/core/styles";
import Grid from "@material-ui/core/Grid";
import NotificationsIcon from '@material-ui/icons/Notifications';
import {
  setSelectedComponentObject,
  resetSelectedCompnentObject,
  setBottomNavComponentObject,
  partialSetSelectedComponentObject,
  setcomponentbgcolor, setNotiCounter
} from "../../redux/actions/appActions";
import { connect } from "react-redux";
import ApiServices from "../../api/api";
import OffileDb from '../../config/pouchDB';
import { gaLogEvent, gaLogScreen } from "../../helpers/analytics";
import { auth } from "../../service/firebase";
import { db } from "../../service/firebase";
import moment from 'moment';
import {setLsData, getLsData, removeLsData}  from "../../service/lsencryption";
import { logError } from "../../helpers/auth";
class Notification extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isLoading: false,
      notificationList: [],
      user: auth().currentUser,
      chats: [],
      surveyList: [],
    };
    this.redirectTopage = this.redirectTopage.bind(this);
    this.loadKnowYourApiData = this.loadKnowYourApiData.bind(this);
    // this.enterFBData = this.enterFBData.bind(this);
  }

  componentDidMount() {
    gaLogEvent("Notification", '', '');
    setLsData('componentbgcolor', '#009596')
    gaLogScreen("Notifications");
    this.props.setcomponentbgcolor('#009596')
    OffileDb.setDatabase()
    // this.setState({
    //   notificationList: getLsData('notificationList')
    // })
    // this.props.setNotiCounter(0)
    // setLsData('notiCounter', 0);
    this.initFB();
    this.props.setBottomNavComponentObject({});
    this.loadOfflineData();
    removeLsData('pageHeader');
  }

  loadOfflineData() {
    var that = this
    OffileDb.getData('surveyList').then(function (result) {
      if (result.status && result.status == 404) {
        //that.getSurveyDetails()
      } else {
        that.setState({
          surveyList: result.data,
          isLoading: false
        });
      }
    });
  }

  initFB() {
    var userId = getLsData('obj').userId;
    let { communityuid, chatConfig, location } = { ...this.props };
    let alertroom = `${communityuid}/mobilealert/${userId}`;
    let now = moment();

    db.ref(alertroom).on("value", (snapshot) => {
      let notificationList = [];
      snapshot.forEach((snap) => {
        var chatNode = {};
        chatNode = snap.val();
        console.log("chatNode", chatNode)
        chatNode.key = snap.key;
        if (chatNode.timestamp) {
          chatNode.daysago = now.diff(chatNode.timestamp, "days")
        }
        var tempData = {};
        tempData = chatNode;
        notificationList.push(tempData);
      });
      notificationList.sort(function (a, b) {
        return a.timestamp - b.timestamp;
      });
      this.setState({
        notificationList
      });
      console.log("chat alert::", notificationList);
    });
  }

  async enterFBData() {

    var userId = getLsData('obj').userId;
    let { communityuid, chatConfig, location } = { ...this.props };
    let alertroom = `${communityuid}/mobilealert/${userId}`;

    let data = {
      title: "admin titled",
      body: "admin body",
      timestamp: Date.now(),
      userid: getLsData('obj').userId,
      systemuid: '',
      read: 0
    };
    var newPostKey = db.ref().child(alertroom).push().key;
    data.msgid = newPostKey;

    var updates = {};
    updates[alertroom + '/' + newPostKey] = data;

    await db.ref().update(updates);
  }

  clearAllMsg() {
    var userId = getLsData('obj').userId;
    let { communityuid, chatConfig, location } = { ...this.props };
    let alertroom = `${communityuid}/mobilealert/${userId}`;

    db.ref(alertroom + '/').remove();
  }

  redirectTopage(notification) {
    console.log("notification", notification);

    // var arr = this.state.notificationList.filter(function (item) {
    //   return item.date !== notification.date
    // })

    // setLsData('notificationList', JSON.stringify(arr))
    // this.setState({
    //   notificationList: arr
    // })

    var userId = getLsData('obj').userId;
    let { communityuid, chatConfig, location } = { ...this.props };
    let alertroom = `${communityuid}/mobilealert/${userId}`;

    db.ref(alertroom + '/' + notification.msgid).transaction(function (msg) {
      msg.read++
      return msg;
    });


    if (notification.page == '/layout/chatwindow' || notification.page == '/layout/adminchat') {
      if (window.location.hash != "#/layout/chatwindow") {
        this.getcomponetColor('peerchat', notification )
        this.setActiveTab(notification)
        this.notificationRedirectPeerchat(notification)
      }
    } else {
      console.log("myNotiRedPage2::", notification.page);
      if (!window.location.hash.includes(notification.page)) {
        this.getcomponetColor(notification.page , notification)
        this.setActiveTab(notification)
        this.notificationRedirect(notification)
      }
    }
  }


  notificationRedirectPeerchat(notification) {
    let user = auth().currentUser
    let FBuser = getLsData("FBuser")
    if (!window.location.hash.includes(notification.page)) {
      if (FBuser != null && !window.location.hash.includes('chatwindow') && notification.senderObj) {
        let senderObj = notification.senderObj
        this.props.history.push({
          pathname: "/layout/chatwindow",
          state: {
            applicant: { id: senderObj.id, urlOfIcon:senderObj.imgsrc, fcmId: senderObj.fcmId, title: notification.title },
            userObj: FBuser,
            chatType: "peer",
          }
        });
      } else if (FBuser != null && !window.location.hash.includes('chatwindow') && notification.applicant && notification.chatType == "group") {
        let grpObj = notification.applicant
        this.props.history.push({
          pathname: "/layout/chatwindow",
          state: {
            applicant: { id: grpObj.id, urlOfIcon:grpObj.imgsrc, title: notification.title, groupName: notification.title },
            userObj: FBuser,
            chatType: "group",
          }
        });
      } else if (notification && notification.chatType == "admin") {
        // sessionStorage.setItem('activeTab', JSON.stringify({ 'chat': 2 }))
        // this.props.history.push("/layout/peerchat");
        let senderObj = notification
        this.props.history.push({
          pathname: "/layout/chatwindow",
          state: {
            applicant: { id: senderObj.id, urlOfIcon:senderObj.imgsrc, fcmId: senderObj.fcmId, title: notification.title },
            userObj: FBuser,
            chatType: "admin",
          }
        });
      } else {
        console.log("notification::", notification);
        this.props.history.push("/layout/peerchat");
        // this.props.history.push({
        //   pathname: "/layout/chatwindow",
        //   state: {
        //     applicant: { id: notification.userid, title: notification.title, groupName: notification.title },
        //     userObj: notification,
        //     chatType: "peer",
        //   }
        // });
      }
    }
  }

  notificationRedirect(notification) {
    let user = auth().currentUser
    if (!window.location.hash.includes(notification.page)) {
      if (notification.page == '/layout/services' && notification.chatType == 'service' && !window.location.hash.includes('ServicesChatWindow')) {
        if(getLsData("FBuser")){
          this.props.history.push({
            pathname: "/layout/ServicesChatWindow",
            caseType: 'open', // TODO dynmic caseType should be replaced
            state: {
              caseObj: { caseId: notification.caseId, chatType: "service", userId: getLsData('obj').userId },
              userObj: { caseId: notification.caseId, chatType: "service", uid: getLsData('FBuser').uid},
              chatType: 'service'
            }
          });
        }else{
          this.props.history.push({
            pathname: "/layout/ServicesChatWindow",
            caseType: 'open', // TODO dynmic caseType should be replaced
            state: {
              caseObj: { caseId: notification.caseId, chatType: "service", userId: getLsData('obj').userId },
              userObj: { caseId: notification.caseId, chatType: "service", uid: getLsData('obj').userId },
              chatType: 'service'
            }
          });
        }
      } else if (notification.additionalInfo && notification.page == "/layout/information") {
        this.redirectToCms(notification)
      } else if (notification.additionalInfo && (notification.page == "/layout/services" || notification.page == "/layout/survey")) {
        this.redirectTOServiecSurveyForm(notification)
      } else {
        this.props.history.push(notification.page);
      }
    }
  }

  redirectTOServiecSurveyForm(notification) {
    console.log("redirectTOServiecSurveyForm", notification)
    let additionalInfo = notification.additionalInfo;
    if (additionalInfo.type == "update" && notification.page == "/layout/services") {
      this.props.history.push({
        pathname: "/layout/ServiceForm",
        state: { id: additionalInfo.id, communityId: this.props.communityuid },
      });
    } else if (additionalInfo.type == "update" && notification.page == "/layout/survey") {
      let mySurvey = [];
      mySurvey = this.state.surveyList.filter(obj => obj.id == notification.additionalInfo.id);
      this.props.history.push({
        pathname: "/layout/SurveyForm",
        state: { id: additionalInfo.id, isSectionEnabled: false, name: mySurvey[0].name },
      });
    } else {
      this.props.history.push(notification.page);
    }
  }

  redirectToCms(notification) {
    let additionalInfo = notification.additionalInfo;
    const { templateID } = this.props;
    if(templateID==1){
      let params = {
        communityId: this.props.communityuid,
        contentId: additionalInfo.parentId,
        languageId: this.props.langId,
        roleId: getLsData("obj").roleId,
        userId: getLsData("obj").userId,
      };
      ApiServices.getRoleWiseContent(params, 'slowinternet').then((res) => {
        try {
          if (res.data.status == 200) {
            if (res.data.data.childs) {
              console.log("cont and child", res.data.data.childs.filter((f)=>f.contentId==additionalInfo.contentId),res.data.data.childs.filter((t) => t.contentId != additionalInfo.contentId))
              setLsData("parentContentId", additionalInfo.parentId)
    this.props.history.push({
      pathname: `/layout/infochild/${additionalInfo.contentId}`,
      state: { content: res.data.data.childs.filter((f)=>f.contentId==additionalInfo.contentId)[0], parentdesc: res.data.data.contentList[0]?.shortDesc, parentname: res.data.data.contentName, parentid: additionalInfo.parentId, siblings: res.data.data.childs.filter((t) => t.contentId != additionalInfo.contentId) }
    });
            }
          }
        } catch (err) {
          console.log("err::", err)
          var errorObj = {
            component: 'Notifications',
            method: 'redirectToCms',
            error: err
          }
          logError(errorObj);
        }
      });
    }else{
      if ((additionalInfo.root == "28" || additionalInfo.contentId == 28) && !window.location.hash.includes('knowyabdbdourrights')) {
        console.log("layur knowyourrights")
        this.redirectToKnowYouRyt(notification)
      } else if ((additionalInfo.root == "51" || additionalInfo.contentId == 51) && !window.location.hash.includes('getknowledgeable')) {
        console.log("layur getknowledgeable")
        this.redirectToGetKnow(notification)
      } else {
        console.log("layur information")
        this.redirectToInfo(notification)
      }
    }
  }

  redirectToInfo(notification) {
    var that = this
    let additionalInfo = notification.additionalInfo;
    let path = additionalInfo.path;
    var menuobj = getLsData('menuList').filter(obj => obj.path == "information" && obj.isactive && obj.visible);
    var contentid = additionalInfo.root == "" ? additionalInfo.contentId : additionalInfo.root
    sessionStorage.setItem('notiAccording', JSON.stringify(path.map(boj => parseInt(boj))))
    console.log(path)
    if(path && path.length == 1 && additionalInfo.parentId == 1 ){
      that.props.history.push({
        pathname: "/layout/information",
        state: {
          name: menuobj[0].name,
          id: menuobj[0].componentId,
          componentbgcolor: menuobj[0].layout.componentbgcolor,
        },
      });
    } else if (path && path.length <= 2) {
      OffileDb.getData('KnowledgeableTabDetail').then(function (result) {
        console.log(result)
        if (!result.status && result.status != 404) {
          var dataobj = result.data.childs.filter(obj => obj.contentId == contentid)
          console.log(dataobj)
          if (dataobj && dataobj.length > 0) {
            that.props.history.push({
              pathname: "/layout/getknowledgeableDetail",
              state: dataobj[0],
            });
          }
        } else if (menuobj && menuobj.length > 0) {
          that.getInfoApiDetail(menuobj[0].componentId, contentid)
        }
      });
    } else {
      this.redirectToInfoChild(path)
    }
  }

  redirectToInfoChild(path){
    console.log("redirectToInfoChild", path)
    var ParentID = path[path.length - 3]
    var contentid = path[path.length - 2]
    var that = this
    var dbId = 'KnowledgeableDetail-' + ParentID;
    OffileDb.getData(dbId).then(function (result) {
      console.log(result)
      if (!result.status && result.status != 404) {
        var dataobj = result.data.childs.filter(obj => obj.contentId == contentid)
        if (dataobj && dataobj.length > 0) {
          setLsData('pageHeader', dataobj[0].contentName)
          that.props.history.push({
            // pathname: `/layout/Knowledgechild/${contentid}`,
            pathname: `/layout/information/${contentid}`,
            state: dataobj[0],
          });
        } 
      } else {
        that.getInfoApiChild(ParentID, contentid)
      }
    });
  }

  getInfoApiChild(ParentID, contentid){
    if (navigator.onLine) {
      let params = {
        communityId: this.props.communityuid,
        contentId: ParentID,
        languageId: this.props.langId,
        roleId: getLsData('obj').roleId,
        userId: getLsData('obj').userId,
      };
      console.log("getrolewise params::", params);
      var dbId = 'KnowledgeableDetail-' + ParentID;
      ApiServices.getRoleWiseContent(params).then((res) => {
        try {
          if (res.data.status == 200) {
            if (res && res.data && res.data.data && res.data.data.childs && res.data.data.childs.length > 0) {
              var dataobj = res.data.data.childs.filter(obj => obj.contentId == contentid)
              if (dataobj && dataobj.length > 0) {
                setLsData('pageHeader', dataobj[0].contentName)
                this.props.history.push({
                  // pathname: `/layout/Knowledgechild/${contentid}`,
                  pathname: `/layout/information/${contentid}`,
                  state: dataobj[0],
                });
              }
              OffileDb.setData(dbId, res.data.data)
            }
          }
        } catch (err) {
          console.log("err::", err)
          var errorObj = {
            component: 'Notifications',
            method: 'getInfoApiChild',
            error: err
          }
          logError(errorObj);
        }
      });
    }
  }

  getInfoApiDetail(contentid, childId) {
    console.log(contentid)
    if (navigator.onLine) {
      let params = {
        communityId: this.props.communityuid,
        contentId: 1,
        languageId: this.props.langId,
        roleId: getLsData('obj').roleId,
        userId: getLsData('obj').userId,
      };
      console.log("getrolewise params::", params);
      ApiServices.getRoleWiseContent(params).then((res) => {
        try {
          if (res.data.status == 200) {
            if (res && res.data && res.data.data && res.data.data.childs && res.data.data.childs.length > 0) {
              var dataobj = res.data.data.childs.filter(obj => obj.contentId == childId)
              if (dataobj && dataobj.length > 0) {
                setLsData('pageHeader', dataobj[0].contentName)
                this.props.history.push({
                  pathname: "/layout/getknowledgeableDetail",
                  state: dataobj[0],
                });
              }
              OffileDb.setData('KnowledgeableTabDetail', res.data.data)
            }
          }
        } catch (err) {
          console.log("err::", err)
          var errorObj = {
            component: 'Notification',
            method: 'getInfoApiDetail',
            error: err
          }
          logError(errorObj);
        }
      });
    }
  }


  redirectToGetKnow(notification) {
    let additionalInfo = notification.additionalInfo;
    let path = additionalInfo.path;
    const { templateID } = this.props;
    console.log(path)
    if (path && path.length == 1 || path.length == 2) {
      if (path && path.length == 2 && path[path.length - 1] == '417') {
        sessionStorage.setItem('activeTab', JSON.stringify({ 'getknowledgeable': 1 }))
      }
      this.props.history.push({
        pathname: "/layout/getknowledgeable",
        state: {
          id: 51
        }
      });
    } else if(path && path.length == 3 || templateID == 2){
      var that = this
      var parentid = path[1]
      var contentid = path[2]
      sessionStorage.setItem('notiAccording', JSON.stringify(path.map(boj => parseInt(boj))))
      OffileDb.getData('KnowledgeableSectionDetail-' + parentid).then(function (result) {
        if (!result.status && result.status != 404) {
          var dataobj = result.data.childs.filter(obj => obj.contentId == contentid)
          console.log(dataobj)
          if (dataobj && dataobj.length > 0 && dataobj[0] && dataobj[0].contentList && dataobj[0].contentList.length > 0) {
            setLsData('pageHeader', dataobj[0].contentName)
            // that.props.history.push({
            //   pathname: "/layout/getknowledgeableDetail",
            //   state: dataobj[0],
            // });
            that.getKnowledgeablSectionApiData(parentid, contentid, true, "KnowledgeableSectionDetail-")
          } else {
            that.getKnowledgeablSectionApiData(parentid, contentid, true, "KnowledgeableSectionDetail-")
          }
        } else {
          that.getKnowledgeablSectionApiData(parentid, contentid, true, "KnowledgeableSectionDetail-")
        }
      });
    } else if(templateID == 1){
      var that = this
      var parentid = additionalInfo.parentId
      var contentid = additionalInfo.contentId
      console.log(parentid, contentid)
      that.getKnowledgeablSectionApiData(parentid, contentid, true, 'KnowledgeableDetail-')
      // OffileDb.getData('KnowledgeableDetail-' + parentid).then(function (result) {
      //   console.log(result)
      //   if (!result.status && result.status != 404) {
      //     var dataobj = result.data.childs.filter(obj => obj.contentId == contentid)
      //     console.log(dataobj)
      //     if (dataobj.length > 0 && dataobj[0].hasChild) {
      //       if(that.props.compObj && that.props.compObj.new != undefined){
      //         that.props.compObj.new.name = dataobj[0].contentName
      //         that.props.setSelectedComponentObject( that.props.compObj.new);
      //       }
      //       setLsData('pageHeader', dataobj[0].contentName)
      //       that.props.history.push({
      //         pathname: "/layout/Knowledgechild/"+dataobj[0].contentId,
      //         state: dataobj[0],
      //       });
      //     } else if(dataobj.length > 0 && !dataobj[0].hasChild) {
      //       sessionStorage.setItem('notiAccording', JSON.stringify(dataobj[0]))
      //       if(that.props.compObj && that.props.compObj.new != undefined){
      //         that.props.compObj.new.name = result.data.contentName
      //         that.props.setSelectedComponentObject( that.props.compObj.new);
      //       }
      //       setLsData('pageHeader', result.data.contentName)
      //       that.props.history.push({
      //         pathname: "/layout/Knowledgechild/"+result.data.contentId,
      //         state: {
      //           contentId: result.data.contentId,
      //           contentList: result.data.contentList,
      //           contentName: result.data.contentName,
      //           hasChild: true,
      //           isLiked: false,
      //           totalComments: result.data.totalComments,
      //           totalLikes: result.data.totalLikes,
      //           totalViews: result.data.totalViews
      //         },
      //       });
      //     } else{
      //       that.getKnowledgeablSectionApiData(parentid, contentid, true, 'KnowledgeableDetail-')
      //     }
      //   } else {
      //     that.getKnowledgeablSectionApiData(parentid, contentid, true, 'KnowledgeableDetail-')
      //   }
      // });
    }
  }

  getKnowledgeablSectionApiData(id, childId, flag, dbID) {
    console.log("getKnowledgeablSectionApiData", id, flag)
    const { templateID } = this.props;
    if (navigator.onLine) {
      let params = {
        communityId: this.props.communityuid,
        contentId: id,
        languageId: this.props.langId,
        roleId: getLsData('obj').roleId,
        userId: getLsData('obj').userId,
      };
      ApiServices.getRoleWiseContent(params).then((res) => {
        try {
          if (res.data.status == 200) {
            console.log(res.data.data)
            if (res.data.data.childs) {
              if (flag) {
                var dataobj = res.data.data.childs.filter(obj => obj.contentId == childId)
              } else {
                var dataobj = [res.data.data]
              }
              console.log(dataobj)
              console.log(dbID)
              OffileDb.setData(dbID + id, res.data.data)
              if (dataobj && dataobj.length > 0 && templateID == 2) {
                setLsData('pageHeader', dataobj[0].contentName)
                this.props.history.push({
                  pathname: "/layout/getknowledgeableDetail",
                  state: dataobj[0],
                });
              } else if(templateID == 1){
                if (dataobj && dataobj.length > 0 && dataobj[0].hasChild) {
                  if(this.props.compObj && this.props.compObj.new != undefined){
                    this.props.compObj.new.name = dataobj[0].contentName
                    this.props.setSelectedComponentObject( this.props.compObj.new);
                  }
                  setLsData('pageHeader', dataobj[0].contentName)
                  this.props.history.push({
                    // pathname: "/layout/Knowledgechild/"+dataobj[0].contentId,
                    pathname: "/layout/information/" + dataobj[0].contentId,
                    state: dataobj[0],
                  });
                } else if(dataobj && dataobj.length > 0 && !dataobj[0].hasChild) {
                  sessionStorage.setItem('notiAccording', JSON.stringify(dataobj[0]))
                  if(this.props.compObj && this.props.compObj.new != undefined){
                    this.props.compObj.new.name = res.data.data.contentName
                    this.props.setSelectedComponentObject( this.props.compObj.new);
                  }
                  setLsData('pageHeader',  res.data.data.contentName)
                  this.props.history.push({
                    // pathname: "/layout/Knowledgechild/"+res.data.data.contentId,
                    pathname: "/layout/information/" + res.data.data.contentId,
                    state: {
                      contentId: res.data.data.contentId,
                      contentList: res.data.data.contentList,
                      contentName: res.data.data.contentName,
                      hasChild: true,
                      isLiked: false,
                      totalComments: res.data.data.totalComments,
                      totalLikes: res.data.data.totalLikes,
                      totalViews: res.data.data.totalViews
                    },
                  });
                }
              }

              
            }
          }
        } catch (err) {
          console.log("err::", err)
          var errorObj = {
            component: 'Notification',
            method: 'getKnowledgeablSectionApiData',
            error: err
          }
          logError(errorObj);
        }
      });
    }
  }


  redirectToKnowYouRyt(notification) {
    let additionalInfo = notification.additionalInfo;
    const { templateID } = this.props;
    let path = additionalInfo.path;
    console.log(path, templateID)
    var that = this
    if (additionalInfo.contentId == 28) {
      this.props.history.push({
        pathname: "/layout/knowyourrights",
        state: {
          id: 28
        }
      });
    } else if (additionalInfo.contentId == 97) {
      this.props.setSelectedComponentObject({ id: 97 });
      this.props.history.push({
        pathname: "/layout/kyrchild",
        state: {
          id: 97
        }
      });
    } else if (additionalInfo.parentId == 97) {
      that.loadKnowYourApiData(additionalInfo.parentId, additionalInfo.contentId)
      // OffileDb.getData('KnowYourRightsDetail-97').then(function (result) {
      //   if (!result.status && result.status != 404) {
      //     var dataobj = result.data.childs.filter(obj => obj.contentId == additionalInfo.contentId)
      //     if (dataobj.length > 0 && templateID == 2) {
      //       that.props.history.push({
      //         pathname: "/layout/getknowyourrightsdetail",
      //         state: dataobj[0],
      //       });
      //     } else if (dataobj.length > 0 && templateID == 1){
      //       sessionStorage.setItem('notiAccording', JSON.stringify(dataobj[0]))
      //       that.props.setSelectedComponentObject({ id: 97 });
      //       that.props.history.push({
      //         pathname: "/layout/kyrchild",
      //         state: {
      //           id: 97
      //         }
      //       });
      //     } 
      //   } else {
      //     that.loadKnowYourApiData(additionalInfo.parentId, additionalInfo.contentId)
      //   }
      // });
    } else {
      var that = this
      var parentid = path[0]
      var contentid = path[1]
      sessionStorage.setItem('notiAccording', JSON.stringify(path.map(boj => parseInt(boj))))
      that.loadKnowYourApiData(parentid, contentid)
      // OffileDb.getData('KnowYourRightsDetail-' + parentid).then(function (result) {
      //   console.log(result)
      //   if (!result.status && result.status != 404) {
      //     var dataobj = result.data.childs.filter(obj => obj.contentId == contentid)
      //     if (dataobj.length > 0  && templateID == 2) {
      //       that.props.history.push({
      //         pathname: "/layout/getknowyourrightsdetail",
      //         state: dataobj[0],
      //       });
      //     } else if(dataobj.length > 0 && parentid == 28 && templateID == 1) {
      //       sessionStorage.setItem('notiAccording', JSON.stringify(dataobj[0]))
      //       that.props.history.push({
      //         pathname: "/layout/knowyourrights",
      //         state: {
      //           id: 28
      //         }
      //       });
      //     }
      //   } else {
      //     that.loadKnowYourApiData(parentid, contentid)
      //   }
      // })
    }
  }

  loadKnowYourApiData(contentid, childId) {
    console.log(contentid)
    const { templateID } = this.props;
    if (navigator.onLine) {
      let params = {
        communityId: this.props.communityuid,
        contentId: contentid,
        languageId: parseInt(this.props.langId),
        roleId: getLsData('obj').roleId,
        userId: getLsData('obj').userId,
      };
      ApiServices.getRoleWiseContent(params).then((res) => {
        try {
          if (res.data.status == 200) {
            if (res.data.data.childs) {
              OffileDb.setData('KnowYourRightsDetail-' + contentid, res.data.data)
              var dataobj = res.data.data.childs.filter(obj => obj.contentId == childId)
              if (dataobj && dataobj.length > 0 && templateID == 2) {
                this.props.history.push({
                  pathname: "/layout/getknowyourrightsdetail",
                  state: dataobj[0],
                });
              } else if (dataobj && dataobj.length > 0 && templateID == 1){
                sessionStorage.setItem('notiAccording', JSON.stringify(dataobj[0]))
                this.props.setSelectedComponentObject({ id: 97 });
                this.props.history.push({
                  pathname: "/layout/kyrchild",
                  state: {
                    id: 97
                  }
                });
              }
            }
          }
        } catch (err) {
          console.log("err::", err)
          var errorObj = {
            component: 'Notification',
            method: 'loadKnowYourApiData',
            error: err
          }
          logError(errorObj);
        }
      });
    }
  }


  setActiveTab(obj) {
    console.log('activeTanchech:', obj)
    if (obj.page.includes('services')) {
      sessionStorage.setItem('activeTab', JSON.stringify({ 'service': 1 }))
    } else if (obj.page.includes('peerchat') || obj.page.includes('chatwindow')) {
      if (obj.chatType == 'peer') {
        sessionStorage.setItem('activeTab', JSON.stringify({ 'chat': 1 }))
      }
    }
  }


  getcomponetColor(linkpath, notification) {
    console.log(linkpath)
    var that = this;
    let additionalInfo = notification.additionalInfo;
    var menulist = getLsData('menuList');
    if (menulist &&  linkpath != "/layout/information") {
      var obj = menulist.filter(obj => linkpath.includes(obj.path));
      if (obj && obj.length > 0) {
        let bgcolor = obj[0].layout.componentbgcolor
        let id = obj[0].componentId
        let name = obj[0].name
        setLsData('componentbgcolor', bgcolor)
        that.props.setcomponentbgcolor(bgcolor)
        that.props.setBottomNavComponentObject({ componentbgcolor: bgcolor, id: id, name: name });
      }
    }  else if (notification.additionalInfo && notification.page == "/layout/information") {
      if ((additionalInfo.root == "28" || additionalInfo.contentId == 28) && !window.location.hash.includes('knowyabdbdourrights')) {
        console.log("layur knowyourrights")
        setLsData('componentbgcolor', '#b40a32')
      } else if ((additionalInfo.root == "51" || additionalInfo.contentId == 51) && !window.location.hash.includes('getknowledgeable')) {
        console.log("layur getknowledgeable")
        setLsData('componentbgcolor', '#2366a7')
      } else {
        console.log("layur information")
      }
    }
  }

  render() {
    const { classes, theme } = this.props;
    const { t } = this.props;
    const { templateID } = this.props;
    var compcolor = setLsData('componentbgcolor')
    let colorStyles = templateID == 2 ? { background: compcolor } : {};
    let bgStyles = templateID == 2 ? { background: `url(${this.state.background})` } : {};
    // let notificationListCount = this.state.notificationList.filter(function (obj) { return obj.read == 0 })
    let notificationListCount = this.state.notificationList;

    console.log(this.state.notificationList)

    return (
      <div className="gkdivcontent getknowledgeable_page">
        {
          !notificationListCount || notificationListCount.length == 0 ? '' :
            <div className="clearall-wrap">
              <span onClick={() => this.clearAllMsg()} className="clearall-btn">Clear all</span>
            </div>
        }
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


        {
          !this.state.notificationList || this.state.notificationList.length == 0 ? (
            <div className="markerList pt-0px d-flex align-items-center justify-content-center ">
              <Grid container spacing={3} className="gridcontainer notification_info_maindiv border-bottom-none">
                <Grid item xs={12} className="notification_icon_holder d-flex align-items-center justify-content-center flex-direction-column ">
                  <div className="notification_bg_image"></div>
                  <p className="notifications_heading fs-25px">{t('No New Notifications')}</p>
                </Grid>
              </Grid>
            </div>
          ) : (
            <div className="nitiList pt-0px ">

              {
                this.state && this.state.notificationList && this.state.notificationList.length > 0 && this.state.notificationList.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)).map((obj) => {
                  return (
                    <div>
                      {obj.daysago < 30 ? (
                        <Grid onClick={() => this.redirectTopage(obj)} container spacing={3} className={obj.read ? 'gridcontainer notification_info_maindiv read' : 'gridcontainer notification_info_maindiv unread'}>
                          <Grid item xs={2} className="notification_icon_holder d-flex align-items-center justify-content-center">
                            <NotificationsIcon />
                          </Grid>
                          <Grid item xs={10} className="d-flex justify-content-center flex-direction-column">
                            <p className="notifications_heading">{t(obj.title)}</p>
                            <p className="notifications_subheading">{obj.body}</p>
                          </Grid>
                        </Grid>
                      ) : ''}
                    </div>)
                })
              }
            </div>
          )
        }
      </div>
    );
  }
}

const mapStateToProps = (state) => {
  let { storeState } = state;
  return {
    templateID: getLsData('templateID') != null ? getLsData('templateID') : storeState.templateID,
    langId: storeState.langId,
    activeTabObj: storeState.activeTabObj,
    componentbgcolor: storeState.componentbgcolor,
    compObj: storeState.componentObj,
    communityuid: storeState.communityId,
  };
};

// export default connect(mapStateToProps)(Services);

const transSerives = withTranslation()(Notification);
const ThemeServices = withTheme(transSerives);

const routeServices = withRouter(ThemeServices);
export default connect(mapStateToProps, {
  setSelectedComponentObject,
  resetSelectedCompnentObject,
  setBottomNavComponentObject,
  partialSetSelectedComponentObject,
  setcomponentbgcolor,
  setNotiCounter
})(routeServices);
