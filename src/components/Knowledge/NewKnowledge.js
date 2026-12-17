import React, { Component } from "react";
import * as _ from "lodash";
import { withTranslation } from "react-i18next";
import PropTypes from "prop-types";
import SwipeableViews from "react-swipeable-views";
import { connect } from "react-redux";
import {withRouter} from "react-router-dom";
import {
  withStyles,
  makeStyles,
  withTheme,
} from "@material-ui/core/styles";
import AppBar from "@material-ui/core/AppBar";
import Tabs from "@material-ui/core/Tabs";
import Tab from "@material-ui/core/Tab";
import Typography from "@material-ui/core/Typography";
import Box from "@material-ui/core/Box";
import Grid from "@material-ui/core/Grid";
import SearchBar from "material-ui-search-bar";
import List from "@material-ui/core/List";
import Services from "../../api/api";
import KnowledgeList from "../Knowledge/KnowledgeList";
import KnowledgeCard from "../Knowledge/KnowledgeCard";
import Loader from "../loaders/loader";
import { removeSpacetoLowerCase } from "../../api/helper";
import {
  setSelectedComponentObject,
  resetSelectedCompnentObject,
} from "../../redux/actions/appActions";
import OffileDb from '../../config/pouchDB';
// const Jarvis = new Artyom();
import { gaLogEvent, gaLogScreen } from "../../helpers/analytics";
import BottomSheet from "./BottomSheet";
import WifiOffIcon from '@material-ui/icons/WifiOff';
import {setLsData, getLsData, removeLsData}  from "../../service/lsencryption";
import { logError } from "../../helpers/auth";
import { db } from "../../service/firebase";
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

var activeTabIndex = 0

class NewKnowledge extends Component {
  constructor(props) {
    super(props);
    this.state = {
      value: 0,
      tabList: [],
      list: [],
      islikedflag: false,
      orignalList: [],
      isLoading: true,
      bottomSheet: false,
      parentKnowledgeObj: {contentId: 51},
      parentID: 51
    };
    this.handleChange = this.handleChange.bind(this);
    this.handleChangeIndex = this.handleChangeIndex.bind(this);
    this.getKnowledgeableDetail = this.getKnowledgeableDetail.bind(this);
    this.speakText = this.speakText.bind(this);
    this.openBottomshett = this.openBottomshett.bind(this);
    // this.callannyang = this.callannyang.bind(this);
    this.cancelSearch = this.cancelSearch.bind(this);
    this.syncOnlineData = this.syncOnlineData.bind(this);
  }

  componentDidMount() {
    try{
      OffileDb.setDatabase()
      this.checkActiveTab()
      console.log(this.props)
      if (this.props.location.state) {
        this.setState({ isLoading: true, }, () => {
          this.getKnowledgeableDetail(this.props.location.state.id);
        }
        );
      } else if (Object.keys(this.props.selectedComponentObj) && Object.keys(this.props.selectedComponentObj).length != 0) {
        if (this.props.location.pathname == "/layout/getknowledgeable") {
          if (this.props && this.props.selectedComponentObj && Object.keys(this.props.selectedComponentObj.new) && this.props.selectedComponentObj.new && Object.keys(this.props.selectedComponentObj.new).length != 0) {
            this.getKnowledgeableDetail(this.props.selectedComponentObj.new.id);
          } else {
            //this.getKnowledgeableDetail(this.props.selectedComponentObj.prev.id);
            this.props.history.push("/layout");
          }
        } else {
          if (this.props && this.props.selectedComponentObj && Object.keys(this.props.selectedComponentObj.new) && this.props.selectedComponentObj.new && Object.keys(this.props.selectedComponentObj.new).length != 0) {
            this.getKnowledgeableDetail(this.props.selectedComponentObj.new.id);
          }
        }
      } else {
        this.props.history.push("/layout");
      }
      // this.callannyang()
  
      let usageData = {
        'userId': getLsData("obj").userId,
        'module': 'Information',
        'communityId': this.props.communityuid
      }
      if(navigator.onLine){
        Services.saveUsageData(usageData).then((data) => {
          try{
            console.log("UsageData",data);
          }catch(err){
            console.log("err::", err)
            var errorObj = {
              component: 'NewKnowledge',
              method: 'componentDidMount',
              error: err
            }
            logError(errorObj);
          }
        });
      }
      gaLogScreen("NewKnowledge");
    }catch(err){
      console.log(err)
      var errorObj = {
        component: 'NewKnowledge',
        method: 'componentDidMount',
        error: err
      }
      logError(errorObj);
    }
    
  }

  checkActiveTab() {
    var activetab = JSON.parse(sessionStorage.getItem('activeTab'))
    if (activetab != null && activetab['getknowledgeable'] != undefined) {
      this.setState({
        value: activetab['getknowledgeable'],
      });
    }
  }

  syncOnlineData(){
    this.componentDidMount();
  }
  // callannyang(){
  //   var that = this;
  //   annyang.addCallback('resultNoMatch', function(phrases) {
  //     if(phrases != null && phrases.length > 0){
  //       console.log('Speech recognized : ' + phrases[0]);
  //       var triggerFlag = false;
  //       var triggerWords = ["view", "take me", "reveal", "display", "exhibit", "present", "choose", "pick", "select", "open", "show", "click", "direct", "navigate", "home", "buksan", "bukas", "ipakita", "go back", "Open", "play"];

  //       for(var str of triggerWords) {
  //         if(phrases[0].includes(str)){
  //             triggerFlag = true;
  //         }
  //       }
  //       if(triggerFlag === true) {

  //         if(phrases[0].includes("basic") || phrases[0].includes("Basic")) {
  //           if(that.state.value == 0) {
  //             that.props.history.push({
  //               pathname: "/layout/getknowledgeableDetail",
  //               state: that.state.list[0],
  //             });
  //           } else {
  //             that.setState({
  //               value: 0,
  //             });
  //             that.getKnowledgeablSectionData(416)
  //           }
  //           // that.speakText("You are in TB Basics information page")
  //         } else if(phrases[0].includes("update") || phrases[0].includes("Update") || phrases[0].includes("news")) {
  //           if(that.state.value == 0) {
  //             that.props.history.push({
  //               pathname: "/layout/getknowledgeableDetail",
  //               state: that.state.list[1],
  //             });
  //           } else {
  //             that.setState({
  //               value: 0,
  //             });
  //             that.getKnowledgeablSectionData(416)
  //           }
  //           // that.speakText("Here you can view latest news from Stop TB Partnership")
  //         } else if(phrases[0].includes("people affected by TB tab") || phrases[0].includes("second tab") || phrases[0].includes("tab 2") || phrases[0].includes("tap 2")){
  //           that.setState({
  //             value: 1,
  //           });
  //           that.getKnowledgeablSectionData(417)
  //         } else if(phrases[0].includes("message") || phrases[0].includes("survivor") || phrases[0].includes("video")) {
  //           if(that.state.value == 1) {
  //             that.props.history.push({
  //               pathname: "/layout/getknowledgeableDetail",
  //               state: that.state.list[0],
  //             });
  //           } else {
  //             that.setState({
  //               value: 1,
  //             });
  //             that.getKnowledgeablSectionData(417)
  //           }
  //           // that.speakText("Here you can view latest news from Stop TB Partnership")
  //         } else if(phrases[0].includes("medical expert") || phrases[0].includes("first tab") || phrases[0].includes("tab 1") || phrases[0].includes("tap 1")){
  //           that.setState({
  //             value: 0,
  //           });
  //           that.getKnowledgeablSectionData(416)
  //         }
  //       }
  //     }
  //   });
  // }


  speakText(text) {
    try{
      console.log("text", text);
      // annyang.abort();
      // let self = this;
      if (window.cordova) {
        document.addEventListener('deviceready', function () {
          window.TTS.speak(text, function () {
            console.log("text::", text);
            // annyang.abort();
          }, function (reason) {
            alert(reason);
          });
        })
      } else {
        // Jarvis.say(text, {onEnd(){
        //   // annyang.abort();
        // }});
      }
      // this.toggleAnnyang();
    }catch(err){
      console.log(err)
      var errorObj = {
        component: 'NewKnowledge',
        method: 'speakText',
        error: err
      }
      logError(errorObj);
    }
  }

  // UNSAFE_componentWillReceiveProps(nextProps) {
  //   console.log('UNSAFE_componentWillReceiveProps>', nextProps)
  //   if(nextProps.location.state && nextProps.location.state.id) {
  //     this.getKnowledgeableDetail(nextProps.location.state.id);
  //   } else if (Object.keys(nextProps.selectedComponentObj.new).length != 0) {
  //     this.getKnowledgeableDetail(nextProps.selectedComponentObj.new.id);
  //   }
  // }

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (nextProps.location.state && nextProps.location.state.id) {
      this.getKnowledgeableDetail(nextProps.location.state.id);
    } else if (Object.keys(nextProps.selectedComponentObj) && Object.keys(nextProps.selectedComponentObj).length != 0) {
      if (nextProps.location.pathname == "/layout/getknowledgeable") {
        if (
          this.props.selectedComponentObj.prev &&
          this.props.selectedComponentObj.prev.id
        ) {
          this.getKnowledgeableDetail(nextProps.selectedComponentObj.prev.id);
        } else {
          this.getKnowledgeableDetail(nextProps.selectedComponentObj.new.id);
        }
      } else {
        if (Object.keys(nextProps.selectedComponentObj.new) && Object.keys(nextProps.selectedComponentObj.new).length != 0) {
          this.getKnowledgeableDetail(nextProps.selectedComponentObj.new.id);
        }
      }
    }
  }

  componentWillUnmount() {
    // this.props.resetSelectedCompnentObject();
  }

  getKnowledgeableDetail(contentid) {
    console.log(contentid)
    this.loadOfflineTabData(contentid)
    // decrease belliocn count for get to know your rights notification
    let userId = getLsData("obj").userId;
    let alertroom = `${this.props.communityuid}/mobilealert/${userId}/`;
    setTimeout(function(){
      try{
        db.ref(alertroom).once("value", (snapshot) => {
          snapshot.forEach((snap) => {
            try{
              let tempObj = snap.val();
              console.log("snap::", tempObj);
              if(tempObj.read == 0){
                if(tempObj && tempObj.chatType == "Information"){
                  if(tempObj.additionalInfo && tempObj.additionalInfo.contentId == contentid){
                    tempObj.read = 1;
                    db.ref(alertroom + tempObj.msgid).update(tempObj);
                  }
                }
              }
            }catch(err){
              console.log("error", err);
            }
          });
        })
      }catch(err){
        console.log("err::", err);
        var errorObj = {
          component: 'NewKnowledge',
          method: 'getKnowledgeableDetail',
          error: err
        }
        logError(errorObj);
      }
    },500)
  }

  getKnowledgeableApiDetail(contentid) {
    if (navigator.onLine) {
      let params = {
        communityId: this.props.communityuid,
        contentId: contentid,
        languageId: this.props.langId,
        roleId: getLsData("obj").roleId,
        userId: getLsData("obj").userId,
      };
      let param = {
        communityId: this.props.communityuid,
        contentIds: [1,contentid],
        userId: getLsData("obj").userId,
      }
      console.log("getContentLikeDataByUserId",param)
      Services.getContentLikeDataByUserId(param).then((res) => {
        try {
          if (res.data && res.data.status == 200) {
            var values = [];
            values.push(Object(res.data.data.contentLikeData))
            OffileDb.setData('getcontentlikedatabyuserid-' + contentid, res.data.data.contentLikeData)
            let final = [];
            values.map((obj) => {
              let keysss = Object.keys(obj);
              keysss.map((o) => {
                if(o == this.props.langId){
                 final.push(obj[o])
                }
              } )
            })
            console.log("finalarr>>",final)
            final.map((object) => {
              let objjj = Object.keys(object);
              objjj.map((x) =>{
                if(x == contentid){
                  console.log(x,contentid,final[0][x])
                  this.setState({
                    islikedflag: final[0][x],
                    isLiked: this.state.islikedflag
                  })
                 }
              })
            }) 
            console.log('islikedflag::',this.state.islikedflag)        
          }
        } catch (err) {
          console.log("err::", err)
          var errorObj = {
            component: 'NewKnowledge',
            method: 'getKnowledgeableApiDetail',
            error: err
          }
          logError(errorObj);
        }
      });

      Services.getRoleWiseContent(params,'slowinternet').then((res) => {
        try {
          if (res.data.status == 200) {
            if (res.data.data.childs) {
              this.setState({ tabList: res.data.data.childs })
              this.getKnowledgeablSectionData(res.data.data.childs[activeTabIndex].contentId)
              OffileDb.setData('KnowledgeableTabDetail', res.data.data)
            }
          }
        } catch (err) {
          console.log("err::", err)
          var errorObj = {
            component: 'NewKnowledge',
            method: 'getKnowledgeableApiDetail',
            error: err
          }
          logError(errorObj);
        }
      });
    }
  }

  getKnowledgeablSectionData(id) {
    this.loadOfflineSectionData(id)
  }

  getKnowledgeablSectionApiData(id) {
    if (navigator.onLine) {
      let params = {
        communityId: this.props.communityuid,
        contentId: id,
        languageId: this.props.langId,
        roleId: getLsData("obj").roleId,
        userId: getLsData("obj").userId,
      };
      let param = {
        communityId: this.props.communityuid,
        contentIds: [1,id],
        userId: getLsData("obj").userId,
      }
      console.log("getContentLikeDataByUserId",param)
      Services.getContentLikeDataByUserId(param).then((res) => {
        try {
          if (res.data && res.data.status == 200) {
            var values = [];
            values.push(Object(res.data.data.contentLikeData))
            OffileDb.setData('getcontentlikedatabyuserid-' + id, res.data.data.contentLikeData)
            let final = [];
            values.map((obj) => {
              let keysss = Object.keys(obj);
              keysss.map((o) => {
                if(o == this.props.langId){
                 final.push(obj[o])
                }
              } )
            })
            console.log("finalarr>>",final)
            final.map((object) => {
              let objjj = Object.keys(object);
              objjj.map((x) =>{
                if(x == id){
                  console.log(x,id,final[0][x])
                  this.setState({
                    islikedflag: final[0][x],
                    isLiked: this.state.islikedflag
                  })
                 }
              })
            }) 
            console.log('islikedflag::',this.state.islikedflag)        
          }
        } catch (err) {
          console.log("err::", err)
          var errorObj = {
            component: 'NewKnowledge',
            method: 'getKnowledgeablSectionApiData',
            error: err
          }
          logError(errorObj);
        }
      });
      Services.getRoleWiseContent(params,'slowinternet').then((res) => {
        try {
          if (res.data.status == 200) {
            if (res.data.data.childs) {
              this.setState(
                {
                  list: res.data.data.childs,
                  orignalList: res.data.data.childs,
                  isLoading: false,
                  parentID: id
                },
                () => { }
              );
              OffileDb.setData('KnowledgeableSectionDetail-' + id, res.data.data)
            }
          }
        } catch (err) {
          console.log("err::", err)
          var errorObj = {
            component: 'NewKnowledge',
            method: 'getKnowledgeablSectionApiData',
            error: err
          }
          logError(errorObj);
        }
      });
    }
  }

  loadOfflineTabData(contentid) {
    try{
    var that = this;
    var contentId = this.state.parentKnowledgeObj.contentId;
    console.log(contentId)
    OffileDb.getData('KnowledgeableTabDetail').then(function (result) {
      console.log(result)
      if (!result.status && result.status != 404) {
        that.setState({
          tabList: result.data.childs,
          isLoading: false,
        });
        that.loadOfflineSectionData(result.data.childs[that.state.value].contentId)
      } else {
        that.getKnowledgeableApiDetail(contentid)
      }
    });
    OffileDb.getData('getcontentlikedatabyuserid-' + contentId).then(function (result) {
      console.log("getcontentlikedatabyuseriddata::", result);
      if (!result.status && result.status != 404) {
        try {
            var values = [];
            values.push(Object(result.data))
            console.log(values)
            let final = [];
            values.map((obj) => {
              let keysss = Object.keys(obj);
              keysss.map((o) => {
                if(o == that.props.langId){
                 final.push(obj[o])
                }
              } )
            })
            console.log("finalarr>>",final)
            final.map((object) => {
              let objjj = Object.keys(object);
              objjj.map((x) =>{
                if(x == contentId){
                  console.log(x,contentId,final[0][x])
                  that.setState({
                    islikedflag: final[0][x],
                    isLiked: that.state.islikedflag
                  })
                 }
              })
            }) 
            console.log('islikedflag::',that.state.islikedflag)        
          
        } catch (err) {
          console.log("err::", err)
          var errorObj = {
            component: 'NewKnowledge',
            method: 'loadOfflineTabData',
            error: err
          }
          logError(errorObj);
        }
      }
    });
    }catch(err){
      console.log(err)
      var errorObj = {
        component: 'NewKnowledge',
        method: 'loadOfflineTabData',
        error: err
      }
      logError(errorObj);
    }
    
  }

  loadOfflineSectionData(id) {
    var that = this;
    var contentId = this.state.parentKnowledgeObj.contentId;
    console.log(contentId)
    OffileDb.getData('KnowledgeableSectionDetail-' + id).then(function (result) {
      console.log(result)
      try {
        gaLogEvent(result.data.contentName, '', '');
        let usageData = {
          'userId': getLsData("obj").userId,
          'module': 'Information',
          'submodule':result.data.contentName,
          'communityId': that.props.communityuid
        }
        if(navigator.onLine){
          Services.saveUsageData(usageData).then((data) => {
            try{
              console.log("UsageData",data);
            }catch(err){
              console.log("err::", err)
              var errorObj = {
                component: 'NewKnowledge',
                method: 'loadOfflineSectionData',
                error: err
              }
              logError(errorObj);
            }
          });
        }
      } catch (err) {
        console.log("err::", err);
        var errorObj = {
          component: 'NewKnowledge',
          method: 'loadOfflineSectionData',
          error: err
        }
        logError(errorObj);
      }
      if (!result.status && result.status != 404) {
        that.setState({
          list: result.data.childs,
          orignalList: result.data.childs,
          isLoading: false,
          parentID: id
        });
      } else {
        that.getKnowledgeablSectionApiData(id)
      }
    });
    OffileDb.getData('getcontentlikedatabyuserid-' + id).then(function (result) {
      console.log("getcontentlikedatabyuseriddata::", result);
      if (!result.status && result.status != 404) {
        try {
            var values = [];
            values.push(Object(result.data))
            console.log(values)
            let final = [];
            values.map((obj) => {
              let keysss = Object.keys(obj);
              keysss.map((o) => {
                if(o == that.props.langId){
                 final.push(obj[o])
                }
              } )
            })
            console.log("finalarr>>",final)
            final.map((object) => {
              let objjj = Object.keys(object);
              objjj.map((x) =>{
                if(x == contentId){
                  console.log(x,contentId,final[0][x])
                  that.setState({
                    islikedflag: final[0][x],
                    isLiked: that.state.islikedflag
                  })
                 }
              })
            }) 
            console.log('islikedflag::',that.state.islikedflag)        
          
        } catch (err) {
          console.log("err::", err)
          var errorObj = {
            component: 'NewKnowledge',
            method: 'loadOfflineSectionData',
            error: err
          }
          logError(errorObj);
        }
      }
    });
  }

  handleChange = (event, newValue) => {
    activeTabIndex = newValue
    this.setState({
      value: newValue,
    });
    this.getKnowledgeablSectionData(this.state.tabList[newValue].contentId)
    sessionStorage.setItem('activeTab', JSON.stringify({ 'getknowledgeable': newValue }))
  };

  handleChangeIndex = (index) => {
    activeTabIndex = index
    this.setState({
      value: index,
    });
    this.getKnowledgeablSectionData(this.state.tabList[index].contentId)
    sessionStorage.setItem('activeTab', JSON.stringify({ 'getknowledgeable': index }))
  };

  handleOnSearch = (e) => {
    try{
      let topicList = _.cloneDeep(this.state.orignalList);
      let filtered = [];
      filtered = topicList.filter(function (str) {
        let finalstring = str.contentList[0].shortDesc + str.contentName; 
        return (
          (removeSpacetoLowerCase(finalstring)).indexOf(
            removeSpacetoLowerCase(e)
          ) !== -1
        );
      });
      console.log("changeDate3>>", filtered);
      if (e && e.length == 0) {
        filtered = _.cloneDeep(this.state.orignalList);
      }
      this.setState({
        list: filtered,
      });
    }catch(err){
      console.log(err)
      var errorObj = {
        component: 'NewKnowledge',
        method: 'handleOnSearch',
        error: err
      }
      logError(errorObj);
    }
  };

  cancelSearch(e) {
    this.setState({
      list: this.state.orignalList,
    });
  }

  onDismiss() {
    var contentid = this.state.parentKnowledgeObj.contentId;
    this.setState({
      bottomSheet: false,
    })
    let param = {
      communityId: this.props.communityuid,
      contentIds: [1,contentid],
      userId: getLsData("obj").userId,
    }
    console.log("getContentLikeDataByUserId",param)
    Services.getContentLikeDataByUserId(param).then((res) => {
      try {
        if (res.data && res.data.status == 200) {
          var values = [];
          values.push(Object(res.data.data.contentLikeData))
          OffileDb.setData('getcontentlikedatabyuserid-' + contentid, res.data.data.contentLikeData)
          let final = [];
          values.map((obj) => {
            let keysss = Object.keys(obj);
            keysss.map((o) => {
              if(o == this.props.langId){
               final.push(obj[o])
              }
            } )
          })
          console.log("finalarr>>",final)
          final.map((object) => {
            let objjj = Object.keys(object);
            objjj.map((x) =>{
              if(x == contentid){
                console.log(x,contentid,final[0][x])
                this.setState({
                  islikedflag: final[0][x],
                  isLiked: this.state.islikedflag
                })
               }
            })
          }) 
          console.log('islikedflag::',this.state.islikedflag)        
        }
      } catch (err) {
        console.log("err::", err)
        var errorObj = {
          component: 'NewKnowledge',
          method: 'onDismiss',
          error: err
        }
        logError(errorObj);
      }
    });
  }

  openBottomshett(obj) {
    console.log(obj,this.props)
    var contentId = this.state.parentKnowledgeObj.contentId;
    console.log(contentId,obj.contentId,this.state.parentID)
    var that = this;
    let param = {
      communityId: that.props.communityuid,
      contentIds: [1,that.state.parentID],
      userId: getLsData("obj").userId,
    }
    console.log("getContentLikeDataByUserId",param)
    Services.getContentLikeDataByUserId(param).then((res) => {
      try {
        if (res.data && res.data.status == 200) {
          var values = [];
          OffileDb.setData('getcontentlikedatabyuserid-' +that.state.parentID, res.data.data.contentLikeData)
          values.push(Object(res.data.data.contentLikeData))
          let final = [];
          values.map((obj) => {
            let keysss = Object.keys(obj);
            keysss.map((o) => {
              if(o == that.props.langId){
               final.push(obj[o])
              }
            } )
          })
          console.log("finalarr>>",final)
          final.map((object) => {
            let objjj = Object.keys(object);
            objjj.map((x) =>{
              if(x == obj.contentId){
                console.log(x,obj.contentId,final[0][x])
                that.setState({
                  islikedflag: final[0][x],
                  isLiked: that.state.islikedflag,
                  bottomSheet: true,
                  knowledgeObj: obj,
                  parentKnowledgeObj: { contentId: that.state.tabList[that.state.value].contentId }
                })
               }
            })
          }) 
          console.log('islikedflag::',that.state.islikedflag)        
        }
      } catch (err) {
        console.log("err::", err)
        var errorObj = {
          component: 'NewKnowledge',
          method: 'openBottomshett',
          error: err
        }
        logError(errorObj);
      }
    });
    // that.props.setSelectedComponentObject({ id: obj.contentId, name: obj.contentName});
    // OffileDb.getData('getcontentlikedatabyuserid-' + this.state.parentID).then(function (result) {
    //   console.log("getcontentlikedatabyuseriddata::", result);
    //   if (!result.status && result.status != 404) {
    //     try {
    //         var values = [];
    //         values.push(Object(result.data))
    //         console.log(values)
    //         let final = [];
    //         values.map((obj) => {
    //           let keysss = Object.keys(obj);
    //           keysss.map((o) => {
    //             if(o == that.props.langId){
    //              final.push(obj[o])
    //             }
    //           } )
    //         })
    //         console.log("finalarr>>",final)
    //         final.map((object) => {
    //           let objjj = Object.keys(object);
    //           objjj.map((x) =>{
    //             if(x == obj.contentId){
    //               console.log(x,contentId,obj.contentId,final[0][x])
    //               that.setState({
    //                 islikedflag: final[0][x],        
    //               })
    //               that.setState({
    //                 isLiked: that.state.islikedflag,
    //                 bottomSheet: true,
    //                 knowledgeObj: obj,
    //                 parentKnowledgeObj: { contentId: that.state.tabList[that.state.value].contentId }
    //               })
    //              }
    //           })
    //         }) 
    //         console.log('islikedflag::',that.state.islikedflag)        
          
    //     } catch (err) {
    //       console.log("err::", err)
    //       var errorObj = {
    //         component: 'NewKnowledge',
    //         method: 'openBottomshett',
    //         error: err
    //       }
    //       logError(errorObj);
    //     }
    //   }
    // });
    // this.setState({
    //   bottomSheet: true,
    //   knowledgeObj: obj,
    //   parentKnowledgeObj: { contentId: this.state.tabList[this.state.value].contentId }
    // })
  }

  loadParentData(result, id) {
    var that = this;
    console.log('info', result, id)
    // OffileDb.setData('KnowledgeableTabDetail', result)
    // this.setState({
    //   tabList: result.childs,
    //   orignalList: result.childs,
    // });
    OffileDb.setData('KnowledgeableSectionDetail-' + id, result)
    OffileDb.getData('getcontentlikedatabyuserid-' + id).then(function (result) {
      console.log("getcontentlikedatabyuseriddata::", result);
      if (!result.status && result.status != 404) {
        try {
            var values = [];
            values.push(Object(result.data))
            console.log(values)
            let final = [];
            values.map((obj) => {
              let keysss = Object.keys(obj);
              keysss.map((o) => {
                if(o == that.props.langId){
                 final.push(obj[o])
                }
              } )
            })
            console.log("finalarr>>",final)
            final.map((object) => {
              let objjj = Object.keys(object);
              objjj.map((x) =>{
                if(x == id){
                  console.log(x,id,final[0][x])
                  that.setState({
                    islikedflag: final[0][x],
                    isLiked: that.state.islikedflag
                  })
                 }
              })
            }) 
            console.log('islikedflag::',that.state.islikedflag)        
          
        } catch (err) {
          console.log("err::", err)
          var errorObj = {
            component: 'NewKnowledge',
            method: 'loadParentData',
            error: err
          }
          logError(errorObj);
        }
      }
    });
    that.setState({
        list: result.childs,
        orignalList: result.childs,
      });
  }

  render() {
    const { t } = this.props;
    const { classes, theme } = this.props;
    const { templateID } = this.props;
    var compcolor  =  getLsData('componentbgcolor')
    let colorStyles = templateID == 3 ? { background: compcolor } : {};
    let bgStyles = templateID == 3 ? { background: `url(${this.state.background})` } : {};
    // const theme = useTheme();
    return (
      <div className="gk-page getknowledgeable_page getinfopage">
        {/* {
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
        } */}
        <div className="gridcontainer">
          <Grid container spacing={3} className="gridcontainer ">
            <div className="text-center getknowledgepagemaindiv">
              <Grid item xs={12} className="gkdivcontent zero getknowledgepagemaindiv">
                <AppBar position="static" color="default" style={colorStyles}>
                  <Tabs
                    value={this.state.value}
                    onChange={this.handleChange}
                    indicatorColor="primary"
                    textColor={templateID == 3 ? "primary" : "#fff"}
                    variant="fullWidth"
                    aria-label="full width tabs example"
                  >
                    {
                      this.state && this.state.tabList && this.state.tabList.length > 0 ? (
                        this.state && this.state.tabList && this.state.tabList.map((tabListObj, index) => {
                          return (<Tab label={t(tabListObj.contentName)} {...a11yProps(index)} />)
                        })
                      ) : ('')
                    }
                  </Tabs>
                </AppBar>
                
                <SwipeableViews
                  axis={theme.direction === "rtl" ? "x-reverse" : "x"}
                  index={this.state.value}
                  onChangeIndex={this.handleChangeIndex}
                  className="infotabcontainer"
                  id="surveyinfotabcontainer"
                >

                  {this.state && this.state.tabList && this.state.tabList.length==0 && navigator.onLine == false ? 
                  (
                    <div className="no-internet" onClick={this.syncOnlineData}>
                      <div className="offline-icon"><WifiOffIcon /></div>
                      <div className="offline-desc">{t("You are in offline mode")}</div>
                    </div>
                  ):(
                    this.state && this.state.tabList && this.state.tabList.length > 0 ?  (
                      this.state && this.state.tabList && this.state.tabList.map((tabListObj, index) => {
                        return (
                          <>
                            <TabPanel
                              className="bg-knowledge-tab"
                              value={this.state.value}
                              index={index}
                              dir={theme.direction}
                            >
                              {this.state.isLoading ? (
                                <Loader isLoading={this.state.isLoading} />
                              ) : (
                                <>
                                  <SearchBar
                                    placeholder={t('Search')}
                                    className="getaccess-searchbar"
                                    onChange={this.handleOnSearch}
                                    onCancelSearch={this.cancelSearch}
                                  />
                                  <div
                                    className={this.state && this.state.list && this.state.list.length == 0 ? "knowledge-white-background" : ""}
                                  >
                                    {this.state && !this.state.isLoading &&
                                      this.state && this.state.list && this.state.list.length == 0 ? (
                                        // <strong><p>{t('No Data Found')}</p></strong>
                                        <></>
                                        // <Loader isLoading={true} />
                                    ) : (
                                      <List className="knowledgable-list knowledge-list">
                                        {this.state.list.map((knowledgeObj, index) => {
                                          return (
                                            templateID == 3 ? <KnowledgeList parentID={this.state.parentID} islikedval = {this.state.islikedflag} knowledgeObj={knowledgeObj} /> : <KnowledgeCard openBottomshett={(obj) => this.openBottomshett(obj)} islikedval = {this.state.islikedflag} knowledgeObj={knowledgeObj} parentID={this.state.parentID} />
                                          );
                                        })}
                                      </List>
                                    )}
                                    {
                                      this.state.bottomSheet && <BottomSheet loadParentData={(res, id) => this.loadParentData(res, id)} islikedval = {this.state.islikedflag} parentObj={this.state.parentKnowledgeObj} onDismiss={() => this.onDismiss()} open={this.state.bottomSheet} knowledgeObj={this.state.knowledgeObj}></BottomSheet>
                                    }
                                  </div>
                                </>
                              )}
                            </TabPanel>
                          </>
                        )
                      })
                    ) : ('')
                )  }

                </SwipeableViews>
                
              </Grid>
            </div>
          </Grid>
        </div>
        {/* <AiBot /> */}
      </div>
    );
  }
}

NewKnowledge.propTypes = {
  classes: PropTypes.object.isRequired,
};

const mapStateToProps = (state) => {
  let { storeState } = state;
  return {
    templateID: getLsData('templateID') != null ? getLsData('templateID') : storeState.templateID,
    communityuid: storeState.communityId,
    langId: storeState.langId,
    selectedComponentObj: storeState.componentObj,
    selectedBottomComponentObj: storeState.bottomComponentObj,
    componentbgcolor: storeState.componentbgcolor
  };
};

const transNewKnowledge = withTranslation()(NewKnowledge);
const ThemeNewKnowledge = withTheme(transNewKnowledge);
const FinalNewKnowledge = withStyles(useStyles)(ThemeNewKnowledge);
const routeNewKnowledge = withRouter(FinalNewKnowledge);
export default connect(mapStateToProps, {
  setSelectedComponentObject,
  resetSelectedCompnentObject,
})(routeNewKnowledge);
