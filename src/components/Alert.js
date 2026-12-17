import React, {Component } from "react";
import Alert from '@material-ui/lab/Alert';
import { connect } from "react-redux";
import {withRouter} from "react-router-dom";
import OffileDb from '../config/pouchDB';
import { auth } from "../service/firebase";
import ApiServices from "../api/api";
import { withTranslation} from "react-i18next";
import {withTheme,} from "@material-ui/core/styles";
import {
  setSelectedComponentObject,
  resetSelectedCompnentObject,
  setBottomNavComponentObject,
  partialSetSelectedComponentObject,
  setcomponentbgcolor, setNotiCounter
} from "../redux/actions/appActions";
import { getLsData, setLsData } from "../service/lsencryption";
import { logError } from "../helpers/auth";
class ActionAlerts extends Component {
  constructor(props) {
    super(props);
    this.state = {
      showAlert: false,
      myMessage: {}

    }
    this.redirectTopage = this.redirectTopage.bind(this);
    this.loadKnowYourApiData = this.loadKnowYourApiData.bind(this);
  }
  componentDidMount() {
    console.log("inside Alert componentDidMount");
    setLsData('componentbgcolor', '#009596')
    this.props.setcomponentbgcolor('#009596')
    let demoMessage = {
      additionalInfo: {
        contentId: 28,
        contentName: "Get To Know Your Rights",
        parentId: 1,
        path: ['28'],
        root: ""
      },
      body: "hi test broadcast",
      daysago: 0,
      key: "-MvxAoTh8mOG8vQgTgzi",
      msgid: "-MvxAoTh8mOG8vQgTgzi",
      page: "/layout/information",
      read: 0,
      timestamp: 1644925239360,
      title: "Broadcast Message",
    }
    if(this.props.foreGroundNotification){
      this.setState(
        {
          showAlert : true,
          myMessage: this.props.foreGroundNotification
        })
    }
    // this.setState(
    //   {
    //     showAlert : true,
    //     myMessage: demoMessage
    //   })
  
  }
  componentDidUpdate() {
    console.log("inside Alert componentDidUpdate")
  }
  componentWillReceiveProps(nextProps) {
    console.log("alert nextProps::", nextProps)
    // You don't have to do this check first, but it can help prevent an unneeded render
    // console.log(nextProps.editRemainderObj, this.props.editRemainderObj)
    if (nextProps.foreGroundNotification != this.props.foreGroundNotification) {
      console.log("inside Alert UNSAFE_componentWillReceiveProps")
      this.setState(
        {
          showAlert : true,
          myMessage: nextProps.foreGroundNotification
        })
    }
  }

  closeAlert(e){
    e.preventDefault(true)
    this.setState({showAlert : false});
    e.stopPropagation(true)
  }

  redirectTopage(notification) {
    this.setState({showAlert : false});
    console.log("notification", notification);
    if(notification.additionalInfo && (typeof notification.additionalInfo == "string")){
      let additionalInfo = JSON.parse(notification.additionalInfo);
      notification.additionalInfo = additionalInfo;
    };

    // var userId = getLsData('obj').userId;
    // let { communityuid, chatConfig, location } = { ...this.props };
    // let alertroom = `${communityuid}/mobilealert/${userId}`;

    // db.ref(alertroom + '/' + notification.msgid).transaction(function (msg) {
    //   msg.read++
    //   return msg;
    // });


    if (notification.page == '/layout/chatwindow' || notification.page == '/layout/adminchat') {
      if (window.location.hash != "#/layout/chatwindow") {
        this.getcomponetColor('peerchat', notification )
        this.setActiveTab(notification)
        this.notificationRedirectPeerchat(notification)
      }
    } else {
      console.log("notification2::", notification.page);
      // if (!window.location.hash.includes(notification.page)) {
        this.getcomponetColor(notification.page , notification)
        this.setActiveTab(notification)
        this.notificationRedirect(notification)
      // }
    }
  }

  notificationRedirectPeerchat(notification) {
    console.log("notificationRedirectPeerchat", notification)
    let user = auth().currentUser
    let FBuser = getLsData("FBuser")
    if (!window.location.hash.includes(notification.page)) {
      if (FBuser != null && !window.location.hash.includes('chatwindow') && notification.senderObj) {
        let senderObj = JSON.parse(notification.senderObj)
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
    console.log("inside notificationRedirect", notification)
    let user = auth().currentUser
    // if (!window.location.hash.includes(notification.page)) {
      if (notification.page == '/layout/services' && notification.chatType == 'peer' && window.location.hash.includes('ServicesChatWindow')) {
        return false;
      }else if (notification.page == '/layout/services' && notification.chatType == 'peer' && !window.location.hash.includes('ServicesChatWindow')) {
        console.log("inside notificationRedirect if::", notification)
        if(getLsData("FBuser")){
          this.props.history.push({
            pathname: "/layout/ServicesChatWindow",
            state: {
              caseObj: { caseId: notification.caseId, chatType: "peer", userId: getLsData("obj").userId },
              userObj: { caseId: notification.caseId, chatType: "peer", uid: getLsData("FBuser").uid },
              chatType: 'peer'
            }
          });
        }else{
          console.log("inside notificationRedirect else::", notification)
          this.props.history.push({
            pathname: "/layout/ServicesChatWindow",
            state: {
              caseObj: { caseId: notification.caseId, chatType: "peer", userId: getLsData("obj").userId },
              userObj: { caseId: notification.caseId, chatType: "peer", uid: getLsData("obj").userId },
              chatType: 'peer'
            }
          });
        }
      } else if (notification.additionalInfo && notification.page == "/layout/information") {
        console.log("redirect to information::", notification)
        if (!window.location.hash.includes(notification.page)) {
          this.redirectToCms(notification)
        }
      } else if (notification.additionalInfo && (notification.page == "/layout/services" || notification.page == "/layout/survey")) {
        console.log("redirect to services::", notification)
        this.redirectTOServiecSurveyForm(notification)
      } else if(notification.page == '/layout/services' && notification.chatType == 'peer' && window.location.hash.includes('ServicesChatWindow')){
        return false;
      } else {
        console.log("redirect to else executed::", notification)
        this.props.history.push(notification.page);
      }
    // }
  }

  redirectTOServiecSurveyForm(notification) {
    let additionalInfo = notification.additionalInfo; 
    if(typeof notification.additionalInfo == "string"){
      additionalInfo = JSON.parse(notification.additionalInfo);
    };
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
    if(typeof notification.additionalInfo == "string"){
      additionalInfo = JSON.parse(notification.additionalInfo);
    };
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

  redirectToInfo(notification) {
    var that = this
    let additionalInfo = notification.additionalInfo;
    if(typeof notification.additionalInfo == "string"){
      additionalInfo = JSON.parse(notification.additionalInfo);
    };
    let path = additionalInfo.path;
    var menuobj = getLsData("menuList").filter(obj => obj.path == "information" && obj.isactive && obj.visible);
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
            pathname: `/layout/Knowledgechild/${contentid}`,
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
        roleId: getLsData("obj").roleId,
        userId: getLsData("obj").userId,
      };
      console.log("getrolewise params::", params);
      var dbId = 'KnowledgeableDetail-' + ParentID;
      ApiServices.getRoleWiseContent(params).then((res) => {
        try {
          if (res.data.status == 200) {
            if (res.data.data.childs && res.data.data.childs.length > 0) {
              var dataobj = res.data.data.childs.filter(obj => obj.contentId == contentid)
              if (dataobj && dataobj.length > 0) {
                setLsData('pageHeader', dataobj[0].contentName)
                this.props.history.push({
                  pathname: `/layout/Knowledgechild/${contentid}`,
                  state: dataobj[0],
                });
              }
              OffileDb.setData(dbId, res.data.data)
            }
          }
        } catch (err) {
          console.log("err::", err)
          var errorObj = {
            component: 'Alert',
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
        roleId: getLsData("obj").roleId,
        userId: getLsData("obj").userId,
      };
      console.log("getrolewise params::", params);
      ApiServices.getRoleWiseContent(params).then((res) => {
        try {
          if (res.data.status == 200) {
            if (res.data.data.childs && res.data.data.childs.length > 0) {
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
            component: 'Alert',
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
    if(typeof notification.additionalInfo == "string"){
      additionalInfo = JSON.parse(notification.additionalInfo);
    };
    let path = additionalInfo.path;
    const { templateID } = this.props;
    console.log(path)
    if (path && path.length == 1 || path.length == 2) {
      if (path.length == 2 && path[path.length - 1] == '417') {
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
          if (dataobj && dataobj.length > 0 && dataobj[0].contentList.length > 0) {
            setLsData('pageHeader', dataobj[0].contentName)
            // that.props.history.push({
            //   pathname: "/layout/getknowledgeableDetail",
            //   state: dataobj[0],
            // });
            that.getKnowledgeablSectionApiData(contentid, '', false, "KnowledgeableSectionDetail-")
          } else {
            that.getKnowledgeablSectionApiData(contentid, '', false, "KnowledgeableSectionDetail-")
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
    console.log(id, flag)
    const { templateID } = this.props;
    if (navigator.onLine) {
      let params = {
        communityId: this.props.communityuid,
        contentId: id,
        languageId: this.props.langId,
        roleId: getLsData("obj").roleId,
        userId: getLsData("obj").userId,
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
                    pathname: "/layout/Knowledgechild/"+dataobj[0].contentId,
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
                    pathname: "/layout/Knowledgechild/"+res.data.data.contentId,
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
            component: 'Alert',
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
        roleId: getLsData("obj").roleId,
        userId: getLsData("obj").userId,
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
            component: 'Alert',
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
    var menulist = getLsData("menuList");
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
    return (
      <>
        <div className="foreground-alert">
          <Alert onClose={(e) => {this.closeAlert(e)}} onClick={() => this.redirectTopage(this.state.myMessage)} className={this.state.showAlert ? 'show' : 'hide'}>
            <p className="notifications_heading">{this.state.myMessage.title}</p>
            <p className="notifications_subheading">{this.state.myMessage.body}</p>
          </Alert>
          {/* <Alert
            action={
              <Button color="inherit" size="small">
                UNDO
              </Button>
            }
          >
            This is a success alert — check it out!
          </Alert> */}
        </div>
      </>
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
    componentbgcolor: storeState.componentbgcolor,
    compObj: storeState.componentObj,
    foreGroundNotification: storeState.foreGroundNotification
  };
};

const transSerives = withTranslation()(ActionAlerts);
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
