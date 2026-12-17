import React, { Component } from "react";
import { withTranslation } from "react-i18next";
import * as _ from "lodash";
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
import { removeSpacetoLowerCase } from "../../api/helper";
import KnowYourRightsList from "./KnowYourRightsList";
import KnowYourRightsCard from "./KnowYourRightsCard";
import Loader from "../loaders/loader";
import { setSelectedComponentObject, resetSelectedCompnentObject } from "../../redux/actions/appActions";
import OffileDb from '../../config/pouchDB';
import { gaLogEvent, gaLogScreen } from "../../helpers/analytics";
import BottomSheet from "../Knowledge/BottomSheet";
import WifiOffIcon from '@material-ui/icons/WifiOff';
import Link from "@material-ui/core/Link";
import ChatBubbleOutlineIcon from "@material-ui/icons/ChatBubbleOutline";
import ThumbUpAltIcon from "@material-ui/icons/ThumbUpAlt";
import { auth, db } from "../../service/firebase";
import CommentList from "../Comment/CommentList";
import SendIcon from '@material-ui/icons/Send';
import TextField from "@material-ui/core/TextField";
import Button from '@material-ui/core/Button';
import DialogBoxTextArea from "../DialogBox/DialogBoxTextArea";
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
    width: "100%",
  },
  list: {
    width: "100%",
    backgroundColor: theme.palette.background.paper,
  },
}));

class KnowYourRights extends Component {
  constructor(props) {
    super(props);
    this.state = {
      value: 0,
      list: [],
      orignalList: [],
      isLoading: true,
      key: {},
      background: "",
      islikedflag: false,
      bottomSheet: false,
      parentKnowledgeObj: { contentId: 1 },
      content: '',
      currentId: '',
      currentName: '',
      commentList: '',
      totalComments: '',
      totalLikes: '',
      dialogBoxIsOpen: false,
    };
    this.handleChange = this.handleChange.bind(this);
    this.handleChangeIndex = this.handleChangeIndex.bind(this);
    this.getKnowYourRightsDetail = this.getKnowYourRightsDetail.bind(this);
    this.cancelSearch = this.cancelSearch.bind(this);
    this.syncOnlineData = this.syncOnlineData.bind(this);
    this.handleTextAreaChange = this.handleTextAreaChange.bind(this)
    this.addCommentToContent = this.addCommentToContent.bind(this)
    this.onLikeUnlike = this.onLikeUnlike.bind(this)
    this.likeContent = this.likeContent.bind(this)
    this.unlikeContent = this.unlikeContent.bind(this)
    this.getContentWiseComments = this.getContentWiseComments.bind(this)
    this.getParentApiData = this.getParentApiData.bind(this)
    this.loadParentData = this.loadParentData.bind(this)
    this.loadOfflineData = this.loadOfflineData.bind(this)
    this.loadOfflineComment = this.loadOfflineComment.bind(this)
    this.adaddComment = this.addComment.bind(this)
    this.toggleDialogBox = this.toggleDialogBox.bind(this)
  }
  // const classes = useStyles();
  // const theme = useTheme();
  // const [value, setValue] = React.useState(0);

  componentDidMount() {
    try{
      console.log("rights", this.state, this.props)
      gaLogEvent("Get to know your rights", '', '');
      gaLogScreen("KnowYourRights");
      
      OffileDb.setDatabase()
      if (this.props && this.props.location.state) {
        this.setState({ isLoading: true, }, () => {
          this.getKnowYourRightsDetail(this.props.location.state.id);
        });
        this.setState({
          currentId: this.props.location.state.id,
          currentName: this.props.location.state.name
        })
      } else if (Object.keys(this.props.selectedComponentObj) && Object.keys(this.props.selectedComponentObj).length != 0) {
        if (this.props.location.pathname == '/layout/knowyourrights') {
          if (this.props && this.props.selectedComponentObj && this.props.selectedComponentObj.new && Object.keys(this.props.selectedComponentObj.new) && Object.keys(this.props.selectedComponentObj.new).length != 0) {
            this.getKnowYourRightsDetail(this.props.selectedComponentObj.new.id);
            this.setState({
              currentId: this.props.selectedComponentObj.new.id,
              currentName: this.props.selectedComponentObj.new.name
            })
          } else {
            this.props.history.push("/layout");
          }
        } else {
          if (this.props && this.props.selectedComponentObj && this.props.selectedComponentObj.new && Object.keys(this.props.selectedComponentObj.new) && Object.keys(this.props.selectedComponentObj.new).length != 0) {
            this.getKnowYourRightsDetail(this.props.selectedComponentObj.new.id);
            this.setState({
              currentId: this.props.selectedComponentObj.new.id,
              currentName: this.props.selectedComponentObj.new.name
            })
          }
        }
      } else {
        this.props.history.push("/layout");
      }

      let usageData;
      if(!this.props.location.state){
        usageData = {
          'userId': getLsData("obj").userId,
          'module': 'Get To Know Your Rights',
          'communityId': this.props.communityuid
        }
      }
      else{
        usageData = {
          'userId': getLsData("obj").userId,
          'module': 'Get To Know Your Rights',
          'submodule':this.props.location.state.name,
          'communityId': this.props.communityuid
        }
      }
      
      if(navigator.onLine ){
        Services.saveUsageData(usageData).then((data) => {
          try {
            console.log("UsageData", data);
          } catch (err) {
            console.log("err::", err)
          }
        });
      }
      var that = this;
      if(navigator.onLine == false){
        that.setState({ isLoading: false})
      }
    }catch(err){
      console.log(err)
      var errorObj = {
        component: 'KnowYourRights',
        method: 'componentDidMount',
        error: err
      }
      logError(errorObj);
    }
  }

  syncOnlineData(){
    this.componentDidMount();
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (nextProps.location.state && nextProps.location.state.id) {
      this.getKnowYourRightsDetail(nextProps.location.state.id);
    } else if (Object.keys(nextProps.selectedComponentObj) && Object.keys(nextProps.selectedComponentObj).length != 0) {
      if (nextProps.location.pathname == '/layout/knowyourrights') {
        if (this.props.selectedComponentObj.prev && this.props.selectedComponentObj.prev.id) {
          this.getKnowYourRightsDetail(nextProps.selectedComponentObj.prev.id);
        } else {
          this.getKnowYourRightsDetail(nextProps.selectedComponentObj.new.id);
        }
      } else {
        if (Object.keys(nextProps.selectedComponentObj.new) && Object.keys(nextProps.selectedComponentObj.new).length != 0) {
          this.getKnowYourRightsDetail(nextProps.selectedComponentObj.new.id);
        }
      }
    }
  }

  componentWillUnmount() {
    // this.props.resetSelectedCompnentObject();
  }

  getKnowYourRightsDetail(contentid) {
    try{
      console.log(this.props.history.location.pathname)
      if(this.props && this.props.history.location.pathname.includes('knowyourrights')){
       var menuList = getLsData("menuList");
       contentid = menuList.filter(o=> o.path ==  "information")[0]['childs'].filter(o=>o.path == "knowyourrights")[0].componentId
      }
      //contentid = this.props.history.location.pathname.includes('kyrchild')? 97 : 28;
      console.log(contentid)
      setLsData("knowyourrightsparentid",contentid)
      if (navigator.onLine) {
        this.loadApiData(contentid)
      } else {
        this.loadOfflineData(contentid)
      }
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
            component: 'KnowYourRights',
            method: 'getKnowYourRightsDetail',
            error: err
          }
          logError(errorObj);
        }
      },500)
    }catch(err){
      console.log(err)
      var errorObj = {
        component: 'KnowYourRights',
        method: 'getKnowYourRightsDetail',
        error: err
      }
      logError(errorObj);
    }
  }

  loadApiData(contentid) {
    console.log(contentid)
    if (navigator.onLine) {
      let params = {
        communityId: this.props.communityuid,
        contentId: contentid,
        languageId: parseInt(this.props.langId),
        roleId: getLsData("obj").roleId,
        userId: getLsData("obj").userId,
      };
      console.log('getRoleWiseContent:', params)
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
            component: 'KnowYourRights',
            method: 'loadApiData',
            error: err
          }
          logError(errorObj);
        }
      });
      Services.getRoleWiseContent(params,'slowinternet').then((res) => {
        try {
          if (res.data.status == 200) {
            if (res.data.data.childs) {
              this.setState({
                list: res.data.data.childs,
                orignalList: res.data.data.childs,
                isLoading: false,
                background: res.data.data.contentList[0].backgroundImage,
                parentKnowledgeObj: { contentId: contentid },
              });
              console.log("orignalList::", this.state.orignalList);
              this.openNotificationData()
              OffileDb.setData('KnowYourRightsDetail-' + contentid, res.data.data)

            }
            this.setState({
              isLiked: this.state.islikedflag,
              totalComments: res.data.data.totalComments,
              totalLikes: res.data.data.totalLikes
            })
            this.getContentWiseComments(contentid)
          }
        } catch (err) {
          console.log("err::", err)
          var errorObj = {
            component: 'KnowYourRights',
            method: 'loadApiData',
            error: err
          }
          logError(errorObj);
        }
      });
    }
  }


  loadOfflineData(contentid) {
    var that = this
    try{
      OffileDb.getData('KnowYourRightsDetail-' + contentid).then(function (result) {
        if (!result.status && result.status != 404) {
          console.log("offline",contentid)
          that.setState({
            list: result.data.childs,
            orignalList: result.data.childs,
            parentKnowledgeObj: { contentId: contentid },
            isLoading: false,
            isLiked: this.state.islikedflag,
            totalComments: result.data.totalComments,
            totalLikes: result.data.totalLikes
          });
          console.log("orignalList::", that.state.orignalList);
          that.loadOfflineComment(contentid)
          that.openNotificationData()
        } else {
          that.loadApiData(contentid)
        }
      });
    }catch(err){
      console.log(err)
      var errorObj = {
        component: 'KnowYourRights',
        method: 'loadOfflineData',
        error: err
      }
      logError(errorObj);
    }
  }

  openNotificationData() {
    const { templateID } = this.props;
    var notiAcc = JSON.parse(sessionStorage.getItem("notiAccording"))
    if (notiAcc && templateID == 1) {
      sessionStorage.removeItem("notiAccording")
      this.setState({
        bottomSheet: true,
        knowledgeObj: notiAcc,
      })
    }
  }

  handleChange = (event, newValue) => {
    this.setState({
      value: newValue,
    });
    // setValue(newValue);
  };

  handleChangeIndex = (index) => {
    // setValue(index);
    this.setState({
      value: index,
    });
  };

  handleOnSearch = (e) => {
    try {      
      let topicList = _.cloneDeep(this.state.orignalList);
      console.log("topiclist",topicList)
      let filtered = [];
      filtered = topicList.filter(function (str) {
        let finalstring = str.contentList[0].description + str.contentName;
        console.log("description",str.contentList[0].description)
        console.log("contentname",str.contentName)
        console.log("finalstring",finalstring)
        return (
          (removeSpacetoLowerCase(finalstring)).indexOf(
            removeSpacetoLowerCase(e)
          ) !== -1
        );
      });
      console.log("filtered::",filtered);
  
  
      if (e && e.length == 0) {
        filtered = _.cloneDeep(this.state.orignalList);
      }
      this.setState({
        list: filtered,
      });
    } catch (err) {
      console.log(err)
      var errorObj = {
        component: 'KnowYourRights',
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
    //this.props.setSelectedComponentObject({ id: this.props.selectedComponentObj.prev.id, name: this.props.selectedComponentObj.prev.name});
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
                })
                this.setState({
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
          component: 'KnowYourRights',
          method: 'OnDismiss',
          error: err
        }
        logError(errorObj);
      }
    });
  }

  openBottomshett(obj) {
    console.log(obj,this.props)
    var contentId = this.state.parentKnowledgeObj.contentId;
    console.log(contentId,obj.contentId)
    var that = this;
    //this.props.setSelectedComponentObject({ id: obj.contentId, name: obj.contentName});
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
                if(x == obj.contentId){
                  console.log(x,contentId,obj.contentId,final[0][x])
                  that.setState({
                    islikedflag: final[0][x],
                  })
                  that.setState({
                    isLiked: that.state.islikedflag,
                    bottomSheet: true,
                    knowledgeObj: obj,
                  })
                 }
              })
            }) 
            console.log('islikedflag::',that.state.islikedflag)        
          
        } catch (err) {
          console.log("err::", err)
          var errorObj = {
            component: 'KnowYourRights',
            method: 'openBottomshett',
            error: err
          }
          logError(errorObj);
        }
      }
    });
    // that.setState({
    //   bottomSheet: true,
    //   knowledgeObj: obj,
    // })
  }

  loadParentData(result, id) {
    console.log(result, id)
    OffileDb.setData('KnowYourRightsDetail-' + id, result)
    this.setState({
      list: result.childs,
      orignalList: result.childs,
    });
  }

  handleTextAreaChange(event) {
    this.setState({
      content: event.target.value
    })
  }

  addCommentToContent(content) {
    console.log("content",content)
    if (this.state.content != '' || content!='') {
      let user = auth().currentUser
      let params = {
        comment: content?content:this.state.content,
        communityId: this.props.communityuid,
        contentId: this.state.currentId,
        contentName: this.state.currentName,
        profileLink: "",
        userId: getLsData("obj").userId,
        userName: user != null ? user.displayName : '',
        languageId: this.props.langId,
      };
      console.log(params)
      Services.addCommentToContent(params).then((res) => {
        try {
          if (res.data.status == 200) {

            this.setState({
              totalComments: res.data.data.totalComments,
              content: ''
            })
            this.getContentWiseComments();

            this.getParentApiData()
          }
        } catch (err) {
          console.log("err::", err)
          var errorObj = {
            component: 'KnowYourRights',
            method: 'addCommentToContent',
            error: err
          }
          logError(errorObj);
        }
      });
    }
  }

  onLikeUnlike() {
    //console.log(contentobj)
    if (this.state.isLiked) {
      this.unlikeContent();
    } else {
      this.likeContent();
    }
  }

  likeContent() {
    var that = this
    let params = {
      communityId: this.props.communityuid,
      contentId: this.state.currentId,
      contentName: this.state.currentName,
      profileLink: "",
      isLiked: true,
      userId: getLsData("obj").userId,
      userName: "",
      languageId: this.props.langId,
    };
    console.log(params)
    Services.likeContent(params).then((res) => {
      try {
        if (res.data.status == 200) {
          that.setState({
            isLiked: true,
            // totalLikes: res.data.data.totalLikes
            islikedflag: true
          })
          this.getParentApiData()
        }
      } catch (err) {
        console.log("err::", err)
        var errorObj = {
          component: 'KnowYourRights',
          method: 'likeContent',
          error: err
        }
        logError(errorObj);
      }
    });
  }

  unlikeContent() {
    var that = this
    let params = {
      communityId: this.props.communityuid,
      contentId: this.state.currentId,
      contentName: this.state.currentName,
      isLiked: false,
      profileLink: "",
      userId: getLsData("obj").userId,
      userName: "",
      languageId: this.props.langId,
    };
    console.log(params)
    Services.unlikeContent(params).then((res) => {
      try {
        if (res.data.status == 200) {
          that.setState({
            isLiked: false,
            islikedflag: false
            // totalLikes: res.data.data.totalLikes
          })
          this.getParentApiData()
        }
      } catch (err) {
        console.log("err::", err)
        var errorObj = {
          component: 'KnowYourRights',
          method: 'unlikeContent',
          error: err
        }
        logError(errorObj);
      }
    });
  }

getContentWiseComments() {
    console.log("comments")
    if(window.location.hash != "#/layout/knowyourrights"){ 
    if (navigator.onLine) {
      let params = {
        communityId: this.props.communityuid,
        contentId: this.state.currentId,
        // languageId: props.langId,
      };
      var dbid = 'KnowledgeComment-' + this.state.currentId
      Services.getContentWiseComments(params).then((res) => {
        try {
          if (res.data.status == 200) {
            this.setState({
              commentList: res.data.data
            })
            console.log("online",dbid,res.data.data)
            OffileDb.setData(dbid, res.data.data)
          }
        } catch (err) {
          console.log("err::", err)
          var errorObj = {
            component: 'KnowYourRights',
            method: 'getContentWiseComments',
            error: err
          }
          logError(errorObj);
        }
      })
        .catch((err) => {
          console.error("err>>", err);
          var errorObj = {
            component: 'KnowYourRights',
            method: 'getContentWiseComments',
            error: err
          }
          logError(errorObj);
        });
    }
    else {
      this.loadOfflineComment(this.state.currentId)
    }
  }
  }

  loadOfflineComment(contentId) {
    var dbid = 'KnowledgeComment-' + contentId
    console.log("offline",dbid)
    var that = this
    OffileDb.getData(dbid).then(function (result) {
      if (!result.status && result.status != 404) {
        console.log(result.data)
        that.setState({
          commentList: result.data
        })
      }
    });
  }

  getParentApiData() {
    var that= this
    if (navigator.onLine ) {
      var contentId = this.state.parentKnowledgeObj.contentId
      let params = {
        communityId: this.props.communityuid,
        contentId: contentId,
        languageId: this.props.langId,
        roleId: getLsData("obj").roleId,
        userId: getLsData("obj").userId,
      };
      let param = {
        communityId: this.props.communityuid,
        contentIds: [1,contentId],
        userId: getLsData("obj").userId,
      }
      console.log("getContentLikeDataByUserId",param)
      Services.getContentLikeDataByUserId(param).then((res) => {
        try {
          if (res.data && res.data.status == 200) {
            var values = [];
            values.push(Object(res.data.data.contentLikeData))
            OffileDb.setData('getcontentlikedatabyuserid-' + contentId, res.data.data.contentLikeData)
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
                if(x == contentId){
                  console.log(x,contentId,final[0][x])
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
            component: 'KnowYourRights',
            method: 'getContentWiseComments',
            error: err
          }
          logError(errorObj);
        }
      });
      Services.getRoleWiseContent(params,'slowinternet').then((res) => {
        try {
          if (res.data.status == 200) {
            this.setState({
              totalLikes: res.data.data.totalLikes
            })
            that.loadParentData(res.data.data , contentId)
          }
        } catch (err) {
          console.log("err::", err)
          var errorObj = {
            component: 'KnowYourRights',
            method: 'getParentApiData',
            error: err
          }
          logError(errorObj);
        }
      });
    }
  }

  addComment() {
    const { templateID } = this.props;
    if(templateID==3){
      this.setState({
        dialogBoxIsOpen: true,
      })
    }  
  }

  toggleDialogBox(status) {
    this.setState({
      dialogBoxIsOpen: status
    })
  }

  render() {
    const { t } = this.props;
    const { classes, theme } = this.props;
    const { templateID } = this.props;
    var compcolor = getLsData('componentbgcolor')
    let colorStyles = templateID == 3 ? { background: compcolor } : {};
    let bgStyles = templateID == 3 ? { background: `url(${this.state.background})` } : {};
    return (
      <>
        <div className="gk-page homepagegrid-page getknowledge-page getknowledgeable_page" >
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
            <Grid container spacing={3} className="gridcontainer">
              <div className="text-center getknowledgepagemaindiv gkmaindiv_holder">
                <Grid item xs={12} className="gkdivcontent zero getknowledgepagemaindiv ">
                  {
                    templateID == 3 && (
                      <AppBar position="static" color="default" style={colorStyles}>
                        <Tabs
                          value={this.state.value}
                          onChange={this.handleChange}
                          indicatorColor="primary"
                          textColor={templateID == 1 ? "primary" : "#fff"}
                          variant="fullWidth"
                          aria-label="full width tabs example"
                        >
                          <Tab label={t('Know Your Rights')} {...a11yProps(0)} />
                        </Tabs>
                      </AppBar>
                    )
                  }
                  <SwipeableViews
                    axis={theme.direction === "rtl" ? "x-reverse" : "x"}
                    index={this.state.value}
                    onChangeIndex={this.handleChangeIndex}
                    className="infotabcontainer bg-know-your-rights overflowy_hidden" style={bgStyles}>
                    <TabPanel
                      className="know-your-rights-tab-content paddingfixes"
                      value={this.state.value}
                      index={0}
                      dir={theme.direction}
                    >
                      <div className="getknowledgetabsmainholder">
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
                            {
                              window.location.hash == "#/layout/kyrchild" && navigator.onLine && <div className="infolinkcontainer content-detail-action d-flex">
                                <Link onClick={() => this.addComment()}>
                                  <ChatBubbleOutlineIcon />
                                  <span className="likecountholder">
                                    {this.state.totalComments}
                                  </span>
                                </Link>
                                <Link
                                  className={this.state.isLiked ? "active" : ""}
                                  onClick={() => this.onLikeUnlike()}
                                >
                                  <ThumbUpAltIcon />
                                  <span className="likecountholder">
                                    {this.state.totalLikes}
                                  </span>
                                </Link>
                              </div>
                            }
                            <div className={this.state && this.state.list && this.state.list.length == 0 ? "kyr-white-background" : ""}>
                              {this.state && this.state.list && this.state.list.length == 0 ? navigator.onLine == false ?
                                (
                                  <div className="no-internet" onClick={this.syncOnlineData}>
                                    <div className="offline-icon"><WifiOffIcon /></div>
                                    <div className="offline-desc">{t("You are in offline mode")}</div>
                                  </div>
                                ) : (
                                  // <strong><p>{t('No Data Found')}</p></strong>
                                  <></>
                                  // <Loader isLoading={true} />
                                ) : (
                                <List className="know-your-right-list">
                                  {this.state.list.map((kyr) => {
                                    return (
                                      templateID == 3 ? <KnowYourRightsList KnowYourRightsObj={kyr} parentObj={this.state.parentKnowledgeObj}/> : <KnowYourRightsCard openBottomshett={(obj) => this.openBottomshett(obj)} KnowYourRightsObj={kyr} parentObj={this.state.parentKnowledgeObj}/>
                                    );
                                  })}
                                </List>
                              )}
                              {
                                this.state.bottomSheet && <BottomSheet loadParentData={(res, id) => this.loadParentData(res, id)} parentObj={this.state.parentKnowledgeObj} onDismiss={() => this.onDismiss()} open={this.state.bottomSheet} islikedval = {this.state.islikedflag} knowledgeObj={this.state.knowledgeObj}></BottomSheet>
                              }
                            </div>
                          </>
                        )}
                        {
                        window.location.hash == "#/layout/kyrchild" && navigator.onLine && navigator.onLine && templateID == 1 && <>
                          <div className="commentText border-top-grey border-bottom-grey">
                            <p className="commentHeader"> {t('Please enter your comments below')}</p>
                            <Grid container spacing={3}>
                              <Grid item xs={10}>
                                <TextField
                                  id="standard-multiline-static"
                                  className="getinfocommentsec textfieldwrap"
                                  label=""
                                  multiline
                                  // rows={2}
                                  maxRows={Infinity}
                                  value={this.state.content}
                                  onChange={this.handleTextAreaChange}
                                />
                              </Grid>
                              <Grid item xs={2} className="getinfocommentbutton pl-0 text-center">
                                <Button
                                  variant="contained"
                                  color="primary"
                                  disableElevation
                                  onClick={()=>this.addCommentToContent()}
                                  className="commentsend_btn"
                                >
                                  <SendIcon />
                                </Button>
                              </Grid>

                            </Grid>


                          </div>
                          
                        </>
                      }
                      {this.state && this.state.commentList && this.state.commentList.length > 0 && (
                            <div className="posticoncontainer commentsholder">
                              <p className="postinfo hide">{t('Comments')}</p>
                              <CommentList commentList={this.state.commentList} />
                            </div>
                      )}
                      </div>                      
                    </TabPanel>
                  </SwipeableViews>
                </Grid>
              </div>
            </Grid>
            <DialogBoxTextArea
            open={this.state.dialogBoxIsOpen}
            closeDialog={() => this.toggleDialogBox(false)}
            onSubmit={(content) => this.addCommentToContent(content)}
          />
          </div>
          {/* <AiBot /> */}
        </div>
      </>
    );
  }
}

KnowYourRights.propTypes = {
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

const transKnowYourRights = withTranslation()(KnowYourRights);
const ThemeKnowYourRights = withTheme(transKnowYourRights);
const FinalThemeKnowYourRights = withStyles(useStyles)(ThemeKnowYourRights);
const routeNewKnowledge = withRouter(FinalThemeKnowYourRights);
export default connect(mapStateToProps, { setSelectedComponentObject, resetSelectedCompnentObject })(
  routeNewKnowledge
);
