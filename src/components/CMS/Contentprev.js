import React, { Component } from "react";
import i18next from "i18next";
import { connect } from "react-redux";
import swal from "sweetalert";
import { withTranslation } from "react-i18next";
import FavoriteIcon from '@material-ui/icons/Favorite';
import WhatsappFunComp from "../Template/WhatsappFunComp";
import { makeStyles } from "@material-ui/core/styles";
import Grid from '@material-ui/core/Grid';
import List from "@material-ui/core/List";
import ListItem from "@material-ui/core/ListItem";
import AttachmentIcon from '@material-ui/icons/Attachment';
import TextField from "@material-ui/core/TextField";
import DialogBoxTextArea from "../DialogBox/DialogBoxTextArea";
import IconButton from "@material-ui/core/IconButton";
import CommentList from "../Comment/CommentList";
import SendIcon from "@material-ui/icons/Send";
import { auth, db } from "../../service/firebase";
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
import { logError } from "../../helpers/auth";
import moment from 'moment';
import { setLsData, getLsData, removeLsData } from "../../service/lsencryption";
import Slider from "react-slick";
import ReactPlayer from "react-player";
import { removeSpacetoLowerCase } from '../../api/helper'
import Iframe from 'react-iframe'
import RemoveIcon from '@material-ui/icons/Remove';
import FavoriteBorderIcon from '@material-ui/icons/FavoriteBorder';
import ChatBubbleOutlineIcon from '@material-ui/icons/ChatBubbleOutline';
import FiberManualRecordIcon from '@material-ui/icons/FiberManualRecord';
import HomeIcon from '@material-ui/icons/Home';
import ChatBubbleOutlineOutlinedIcon from '@material-ui/icons/ChatBubbleOutlineOutlined';
import RoomOutlinedIcon from '@material-ui/icons/RoomOutlined';
import ChevronLeftIcon from '@material-ui/icons/ChevronLeft';
import Fab from '@material-ui/core/Fab';
import Loader from "../loaders/loader";
import ShareIcon from '@material-ui/icons/Share';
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

class Contentprev extends Component {
  constructor(props) {
    super(props);

    this.state = {
      content: this.props?.location?.state ? this.props?.location?.state?.content : getLsData('childcontent'),
      parentname: this.props?.location?.state ? this.props?.location?.state?.parentname : getLsData('childparentname'),
      parentdesc: this.props?.location?.state ? this.props?.location?.state?.parentdesc : getLsData('childparentdesc'),
      siblings: this.props?.location?.state ? this.props?.location?.state?.siblings : getLsData('childsiblings'),
      parentid: this.props?.location?.state ? this.props?.location?.state?.parentid : getLsData('childparentid'),
      comment: '',
      commentList: getLsData('commentList') ? getLsData('commentList') : '',
      totalComments: '',
      isLiked: false,
      collapseflag: [false, false, false],
      children: [],
      isLoading: true,
      videoFlag: []
    };
    this.myRef = React.createRef()
    this.handleTextAreaChange = this.handleTextAreaChange.bind(this)
    this.addCommentToContent = this.addCommentToContent.bind(this)
    this.getContentWiseComments = this.getContentWiseComments.bind(this)
    this.loadOfflineComment = this.loadOfflineComment.bind(this)
    this.getLikeDislikeCount = this.getLikeDislikeCount.bind(this)
    this.nextClick = this.nextClick.bind(this)
    this.afterChange = this.afterChange.bind(this)
    this.getHttpsUrl = this.getHttpsUrl.bind(this)
    this.openPdf = this.openPdf.bind(this)
  }

  componentDidMount() {
    console.log(this.props)
    if (this && this.props && this.props?.location && this.props?.location?.state) {
      setLsData("childcontent", this.props?.location?.state?.content)
      setLsData("childparentname", this.props?.location?.state?.parentname)
      setLsData("childparentdesc", this.props?.location?.state?.parentdesc)
      setLsData("childsiblings", this.props?.location?.state?.siblings)
      setLsData("childparentid", this.props?.location?.state?.parentid)
    }
    if (this.props && this.props?.location && this.props?.location?.state && this.props?.location?.state?.content && this.props?.location?.state?.content?.contentId) {
      this.setState({
        content: this.props?.location?.state?.content,
        parentname: this.props?.location?.state?.parentname,
        parentid: this.props?.location?.state?.parentid,
        parentdesc: this.props?.location?.state?.parentdesc,
        siblings: this.props?.location?.state?.siblings,
      })
      this.getContentDetails(this.props?.location?.state?.content?.contentId)
      this.getLikeDislikeCount(this.props?.location?.state?.content)
      // this.getContentWiseComments(this.props?.location?.state?.content?.contentId)
      gaLogEvent(this.props?.location?.state?.content?.contentName, '', '');
            let usageData = {
              'userId': getLsData("obj").userId,
              'module': this.props?.location?.state?.parentname ,
              'submodule':this.props?.location?.state?.content?.contentName,
              'communityId': this.props?.communityuid
            }
            if(navigator.onLine){
              Services.saveUsageData(usageData).then((data) => {
                try{
                  console.log("UsageData",data);
                }catch(err){
                  console.log("err::", err)
                }
              });
            }
    }
  }

  componentDidUpdate(prevProps) {
    if (this.props?.location?.state && prevProps) {
      const { state } = { ...this.props?.location };
      const prevPropsstate = prevProps?.location?.state?.content
      console.log(prevPropsstate, state, this.myRef.current)
      if (prevPropsstate.contentId != state?.content?.contentId) {
        this.setState({
          content: this.props?.location?.state?.content,
          parentname: this.props?.location?.state?.parentname,
          parentid: this.props?.location?.state?.parentid,
          parentdesc: this.props?.location?.state?.parentdesc,
          siblings: this.props?.location?.state?.siblings,
        })
        this.getContentDetails(this.props?.location?.state?.content?.contentId)
        this.myRef.current.scrollIntoView({ behavior: 'smooth' })
        gaLogEvent(this.props?.location?.state?.content?.contentName, '', '');
            let usageData = {
              'userId': getLsData("obj").userId,
              'module': this.props?.location?.state?.parentname ,
              'submodule':this.props?.location?.state?.content?.contentName,
              'communityId': this.props?.communityuid
            }
            if(navigator.onLine){
              Services.saveUsageData(usageData).then((data) => {
                try{
                  console.log("UsageData",data);
                }catch(err){
                  console.log("err::", err)
                }
              });
            }
      }
    }
  }

  getContentDetails(id) {
    var that = this
    if (navigator.onLine) {
      let params = {
        communityId: this.props?.communityuid,
        // contentId: this.props?.location?.state?.parentid ? this.props?.location?.state?.parentid : getLsData('parentContentId'),
        contentId: id,
        languageId: this.props.langId,
        roleId: getLsData("obj").roleId,
        userId: getLsData("obj").userId,
      };
      console.log("getRoleWiseContent params", params)
      Services.getRoleWiseContent(params, 'slowinternet').then((res) => {
        try {
          if (res.data.status == 200) {
            if (res?.data?.data) {
              console.log("content", res?.data?.data?.childs[0])
              this.setState({ children: res?.data?.data?.childs })
              this.setState({ isLoading: false })
              OffileDb.setData('cmscontentlist' + id, res?.data?.data?.childs)
            }
          }
        } catch (err) {
          console.log("err::", err)
          var errorObj = {
            component: 'Contentprev',
            method: 'getContentDetails',
            error: err
          }
          this.setState({ isLoading: false })
          logError(errorObj);
        }
      });
      this.getContentWiseComments(id)
    } else {
      OffileDb.getData('cmscontentlist' + id).then(function (result) {
        if (result && result.status != 404) {
          console.log("databaseURL>>", result.data)
          that.setState({ children: result.data })
        }
      });
      that.setState({ isLoading: false })
    }
  }

  handleTextAreaChange(event) {
    this.setState({
      comment: event.target.value
    })
  }

  addCommentToContent(content) {
    console.log("content", content)
    var trimmedComment = this.state.comment ? this.state.comment.trim() : this.state.comment;
    if (trimmedComment || content) {
      let user = auth().currentUser
      let params = {
        comment: content ? content : this.state.comment,
        communityId: this.props?.communityuid,
        contentId: this.props?.location?.state?.content?.contentId,
        contentName: this.props?.location?.state?.content?.contentName,
        profileLink: "",
        userId: getLsData("obj").userId,
        userName: user != null ? user.displayName : '',
        languageId: this.props.langId,
      };
      console.log("addCommentToContent params", params)
      Services.addCommentToContent(params).then((res) => {
        try {
          if (res.data.status == 200) {

            this.setState({
              totalComments: res?.data?.data.totalComments,
              comment: ''
            })
            this.getContentWiseComments();
          }
        } catch (err) {
          console.log("err::", err)
          var errorObj = {
            component: 'Contentprev',
            method: 'addCommentToContent',
            error: err
          }
          logError(errorObj);
        }
      });
    }
  }

  getContentWiseComments() {
    console.log("comments")
    // if(window.location.hash != "#/layout/knowyourrights"){ 
    if (navigator.onLine) {
      let params = {
        communityId: this.props?.communityuid,
        contentId: this.props?.location?.state?.content?.contentId,
        // languageId: props.langId,
      };
      console.log("getContentWiseComments params", params)
      var dbid = 'KnowledgeComment-' + this.props?.location?.state?.content?.contentId
      Services.getContentWiseComments(params).then((res) => {
        try {
          if (res.data.status == 200) {
            this.setState({
              commentList: (res?.data?.data).reverse()
            })
            console.log("online", dbid, res?.data?.data)
            OffileDb.setData(dbid, res?.data?.data)
            setLsData("commentList", res?.data?.data)
          }
        } catch (err) {
          console.log("err::", err)
          var errorObj = {
            component: 'Contentprev',
            method: 'getContentWiseComments',
            error: err
          }
          logError(errorObj);
          this.setState({ commentList: [] })
        }
      })
        .catch((err) => {
          console.error("err>>", err);
          var errorObj = {
            component: 'Contentprev',
            method: 'getContentWiseComments',
            error: err
          }
          this.setState({ commentList: [] })
          logError(errorObj);
        });
    }
    else {
      this.loadOfflineComment(this.props?.location?.state?.content?.contentId)
    }
    // }
  }

  loadOfflineComment(contentId) {
    var dbid = 'KnowledgeComment-' + contentId
    console.log("offline", dbid)
    var that = this
    OffileDb.getData(dbid).then(function (result) {
      if (!result.status && result.status != 404) {
        console.log(result.data)
        that.setState({
          commentList: (result.data).reverse()
        })
      }
    });
  }

  onLikeUnlike(e, content) {
    if (navigator.onLine) {
      this.setState({ isLoading: true })
      if (content.isLiked) {
        this.unlikeContent(content);
      } else {
        this.likeContent(content);
      }
      // this.getLikeDislikeCount(content)
      e.stopPropagation(true);
    }
  }

  likeContent(content) {
    let params = {
      communityId: this.props?.communityuid,
      contentId: content?.contentId,
      contentName: content?.contentName,
      profileLink: "",
      isLiked: true,
      userId: getLsData("obj").userId,
      userName: "",
      languageId: this.props.langId,
    };
    console.log("likecontent params", params)
    Services.likeContent(params).then((res) => {
      try {
        if (res.data.status == 200) {
          this.setState({
            isLiked: true,
            isLoading: false
          })
          this.getLikeDislikeCount(content)
        }
      } catch (err) {
        console.log("err::", err)
        var errorObj = {
          component: 'Contentprev',
          method: 'likeContent',
          error: err
        }
        logError(errorObj);
      }
    });
  }

  unlikeContent(content) {
    let params = {
      communityId: this.props?.communityuid,
      contentId: content?.contentId,
      contentName: content?.contentName,
      isLiked: false,
      profileLink: "",
      userId: getLsData("obj").userId,
      userName: "",
      languageId: this.props.langId,
    };
    console.log("unlikecontent params", params)
    Services.unlikeContent(params).then((res) => {
      try {
        if (res.data.status == 200) {
          this.setState({
            isLiked: false,
            isLoading: false
          })
          this.getLikeDislikeCount(content)
        }
      } catch (err) {
        console.log("err::", err)
        var errorObj = {
          component: 'Contentprev',
          method: 'unlikeContent',
          error: err
        }
        logError(errorObj);
      }
    });
  }

  addComment() {
    const { templateID } = this.props;
    if (templateID == 2) {
      this.setState({
        dialogBoxIsOpen: true,
      })
    }
  }

  handleContentClick(c) {
    try {
      var cmshistroy = getLsData('cmshistroy');
      console.log("cmshistory", cmshistroy, typeof cmshistroy, cmshistroy == [])
      cmshistroy != null ? cmshistroy.push(this.props?.history?.location) : cmshistroy = [this.props?.history?.location]
      setLsData("cmshistroy", cmshistroy)
      console.log("click", c, this.state?.content?.contentName, this.state.children)
      this.props.history.push({
        pathname: `/layout/infochild/${c.contentId}`,
        state: { content: c, parentid: this.state?.content?.contentId, parentdesc: this.state?.content?.contentList[0]?.shortDesc, parentname: this.state?.content?.contentName, siblings: this.state?.children.filter((t) => t?.contentId != c?.contentId) }
      });
    } catch (err) {
      console.log("err::", err);
    }
  }

  handleShowMoreComments(no) {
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
  }

  shareContent() {
    try {
      const { t } = this.props;
      var options = {
        message: t("Title") + (": ") + this.state?.content?.contentName + "\n" + "\n" + t("Description") + (": ") + this.state?.content.contentList[0].shortDesc// not supported on some apps (Facebook, Instagram)
      };
      var onSuccess = function (result) {
        console.log("share success")
      };
      var onError = function (msg) {
        console.log("Sharing failed with message: " + msg);
      };
      if (window.cordova) {
        window.plugins.socialsharing.shareWithOptions(options, onSuccess, onError);
      }

    } catch (err) {
      console.log("err", err);
    }
  }
  shareWhatsappContent() {
    try {
      const { t } = this.props;
      if (window.cordova) {
        window.plugins.socialsharing.shareViaWhatsApp(t("Title") + (": ") + this.state?.content?.contentName + "\n" + "\n" + t("Description") + (": ") + this.state?.content.contentList[0].shortDesc, null, null).then((response) => {
          console.log("whatsapp share success")
        }, error => {
          console.error('Whatsapp share unsuccessful', error);
        }).catch((errorCatch) => { console.error(JSON.stringify(errorCatch)); });
      }
    } catch (err) {
      console.log("err", err);
    }
  }

  getLikeDislikeCount(content) {
    var that = this
    let params = {
      communityId: this.props?.communityuid,
      // contentId: this.props?.location?.state?.parentid ? this.props?.location?.state?.parentid : getLsData('parentContentId'),
      contentId: content.parentId ? content.parentId : this.state?.parentid,
      languageId: this.props.langId,
      roleId: getLsData("obj").roleId,
      userId: getLsData("obj").userId,
    };
    console.log("getRoleWiseContent params", params, content, this.state)
    Services.getRoleWiseContent(params, 'slowinternet').then((res) => {
      try {
        if (res.data.status == 200) {
          if (res?.data?.data) {
            var newcontent = res?.data?.data?.childs.filter(r => r.contentId == content?.contentId)[0]
            console.log("content", res?.data?.data, newcontent)
            this.getContentWiseComments(content?.contentId)
            this.setState({
              content: newcontent,
              isLoading: false
            })
          } else {
            that.setState({ isLoading: false })
          }
        }
      } catch (err) {
        console.log("err::", err)
        var errorObj = {
          component: 'Contentprev',
          method: 'getLikeDislikeCount',
          error: err
        }
        logError(errorObj);
      }
    });
  }

  handleRecClick(c) {
    try {
      var cmshistroy = getLsData('cmshistroy');
      console.log("cmshistory", cmshistroy, typeof cmshistroy, cmshistroy == [])
      cmshistroy != null ? cmshistroy.push(this.props?.history?.location) : cmshistroy = [this.props?.history?.location]
      setLsData("cmshistroy", cmshistroy)
      var newsib = this.state?.siblings
      newsib.push(this.state?.content)
      console.log("click", c, newsib)
      this.props.history.push({
        pathname: `/layout/infochild/${c.contentId}`,
        state: { content: c, parentid: this.state?.parentid, parentdesc: c?.contentList[0]?.shortDesc, parentname: c?.contentName, siblings: newsib.filter((t) => t?.contentId != c?.contentId) }
      });
    } catch (err) {
      console.log("err", err);
    }
  }

  getHttpsUrl(iconurl) {
    var spliurtl = iconurl.split("://")
    let myUrl = null;
    if (spliurtl) {
      myUrl = spliurtl?.length > 1 ? "https://" + spliurtl[1] : "https://" + spliurtl[0];
    }
    return myUrl;
  }

  openPdf(url) {
    console.log(url)
    window.open(url, '_system', 'location=no');
  }

  nextClick(e) {
    var arr = this.state.videoFlag
    arr[e] = false;
    this.setState({ videoFlag: arr })
    // setvideoFlag(arr)
  }

  afterChange(current) {
    // console.log(current)
    //console.log(this.state.videoFlag)
    // this.setState({
    //   currentVideoSlide: current,
    //   isPlay:false
    // })
  }

  render() {
    const { t } = this.props;
    var knowledgeObj = this.state?.content

    var settings = {
      dots: false,
      infinite: false,
      speed: 500,
      slidesToShow: 1,
      swipeToSlide: true,
      adaptiveHeight: true,
      slidesToScroll: 1,
      fade: false,
      arrows: true,
      beforeChange: this.nextClick,
      afterChange: this.afterChange,
    };
    return (
      <>
        {
          this.state?.isLoading ?
            <Loader isLoading={this.state?.isLoading} /> :
            <div className="newgetinfodetailedpage" >
              <Grid container spacing={2} className="gridcontainer">
                <div className="hometopheader w-100">
                  <Grid container spacing={2} className="gridcontainer menuholder">
                    {/* <Grid item xs={1}>
            <ChevronLeftIcon></ChevronLeftIcon>
          </Grid> */}
                    <Grid item xs={10} className="align-items-left">
                      <p className="sectiontitleheading">{this.state?.parentname}</p>
                    </Grid>
                    {/* <Grid item xs={1}>
                <img className="stoptblogoimg whatsapp-icon" onClick={() => this.shareWhatsappContent()} src={imgUrl.whatsappicon} />
              </Grid> */}
                    <Grid item xs={2}>
                      <p className="zero d-flex align-items-center share-icon"><ShareIcon onClick={() => this.shareContent()}></ShareIcon></p>
                    </Grid>
                  </Grid>

                </div>
              </Grid>
              <div className="pagecontentholder">
                <Grid container spacing={2} className="gridcontainer">
                  <div className="w-100 getstartedholder" ref={this.myRef}>
                    {this.state && this.state?.content && this.state?.content?.hasChild ?
                      <>
                        <Grid container spacing={2} className="gridcontainer getstartedsection mt-15px getinfolistholder">
                          {this && this.state && this.state?.content && this.state?.content?.contentList ? (
                            <Grid item xs={12}>
                              <p className="zero">
                                {/* <img className="cardcoverimg" src={this.state?.content.contentList[0].backgroundImage ? this.state?.content.contentList[0].backgroundImage : (this.state?.content.contentList[0].logoURL ? this.state?.content.contentList[0].logoURL : imgUrl.cmsplaceholder)} /> */}
                                <img className="cardcoverimg" src={this.state?.content?.contentList[0]?.logoURL ? this.state?.content?.contentList[0]?.logoURL : (this.state?.content?.contentList[0]?.backgroundImage ? this.state?.content?.contentList[0]?.backgroundImage : imgUrl.cmsplaceholder)} />
                              </p>
                            </Grid>
                          ) : ('')
                          }
                          {
                            this && this.state && this.state?.content && this.state?.content?.contentList ? (
                              <Grid item xs={12} className="getinforightcolumn">
                                <p className="getinfolisttitle">{this.state?.content ? this.state?.content?.contentName : null}</p>
                                <Grid container spacing={2} className="gridcontainer">
                                  {
                                    this.state?.content?.contentList[0]?.sourceLabel ? (
                                      <Grid item xs={4} className="tagdetailholder">
                                        <a className="sourcetext">{t("Source") + (": ") + this.state?.content?.contentList[0]?.sourceLabel}</a>
                                        <RemoveIcon></RemoveIcon>
                                      </Grid>
                                    ) : ("")
                                  }

                                  <Grid item xs={7} className="sourcedetailholder">
                                    <Grid container spacing={2} className="gridcontainer">
                                      {
                                        this.state?.content ? (
                                          <Grid item xs={5} className="likesholder" onClick={(e) => this.onLikeUnlike(e, this.state?.content)}>

                                            {
                                              this.state?.content?.isLiked == true ? (
                                                <FavoriteIcon></FavoriteIcon>
                                              ) : (
                                                <FavoriteBorderIcon></FavoriteBorderIcon>
                                              )
                                            }
                                            <a className="liketext">{(this.state?.content?.totalLikes ? this.state?.content?.totalLikes : 0) + t(" Likes")}</a>
                                          </Grid>
                                        ) : ('')
                                      }
                                      {
                                        this.state?.content ? (
                                          <Grid item xs={7} className="likesholder">
                                            <ChatBubbleOutlineIcon></ChatBubbleOutlineIcon>
                                            <a className="liketext">{(this.state?.content?.totalComments ? this.state?.content?.totalComments : 0) + t(" Comments")}</a>
                                          </Grid>
                                        ) : ('')
                                      }
                                    </Grid>
                                  </Grid>
                                </Grid>
                                {/* <p > */}
                                {console.log("desc", this.state?.content?.contentList[0]?.shortDesc)}
                                {
                                  this.state?.content ? (
                                    // <div className="postdesc" dangerouslySetInnerHTML={{ __html: this.state?.content.contentList[0].shortDesc }} />
                                    <div className="gklistdetails-root gk_bottomsheet_desc_text">
                                      {knowledgeObj?.contentList &&
                                        knowledgeObj?.contentList.length > 0 &&
                                        knowledgeObj?.contentList[0]?.infographics &&
                                        knowledgeObj?.contentList[0]?.infographics?.video &&
                                        knowledgeObj?.contentList[0]?.infographics?.video.length > 0 && (
                                          <div className="text-center championvideobig championimge">
                                            <Slider {...settings} className="slider">
                                              {
                                                knowledgeObj?.contentList[0]?.infographics?.video.map((url, key) => {
                                                  var controflg = knowledgeObj?.contentList[0]?.infographics?.video[key].includes('vimeo')
                                                  return (
                                                    <ReactPlayer
                                                      url={knowledgeObj?.contentList[0]?.infographics?.video[key]}
                                                      width={"100%"}
                                                      height={200}
                                                      style={{ marginTop: "0px" }}
                                                      playing={this.state?.videoFlag[key]}
                                                      onPlay={() => this.onPlay(key)}
                                                      onPause={() => this.onPause(key)}
                                                      controls={controflg}
                                                    />
                                                  )
                                                }
                                                )}
                                            </Slider>
                                          </div>
                                        )
                                      }

                                      {knowledgeObj?.contentList &&
                                        knowledgeObj?.contentList?.length > 0 &&
                                        knowledgeObj?.contentList[0]?.infographics &&
                                        knowledgeObj?.contentList[0]?.infographics?.image &&
                                        knowledgeObj?.contentList[0]?.infographics?.image.length > 0 && (
                                          <div className="text-center championvideobig championimge">
                                            <Slider {...settings} className="slider">
                                              {
                                                knowledgeObj?.contentList[0]?.infographics?.image.map(
                                                  (url, key) => {
                                                    let iurl = this.getHttpsUrl(knowledgeObj?.contentList[0]?.infographics?.image[key])
                                                    return (<img src={iurl} className="" />)
                                                  }
                                                )}
                                            </Slider>
                                          </div>
                                        )
                                      }
                                      <div dangerouslySetInnerHTML={{ __html: knowledgeObj?.contentList[0]?.description ? knowledgeObj?.contentList[0]?.description : knowledgeObj?.contentList[0]?.shortDesc }} />
                                      {knowledgeObj?.contentList &&
                                        knowledgeObj?.contentList.length > 0 &&
                                        knowledgeObj?.contentList[0]?.infographics &&
                                        Object.keys(knowledgeObj?.contentList[0]?.infographics).length >
                                        0 &&
                                        knowledgeObj?.contentList[0]?.infographics?.pdf &&
                                        knowledgeObj?.contentList[0]?.infographics?.pdf.length > 0 &&
                                        knowledgeObj?.contentList[0]?.infographics?.pdf.map((pdf) => {
                                          return (
                                            window.cordova ?
                                              <Button variant="contained" onClick={() => this.openPdf(pdf)}>{t('Open Pdf')}</Button> :
                                              <Iframe url={pdf}
                                                width={"100%"}
                                                height="450px"
                                                id={removeSpacetoLowerCase(knowledgeObj?.contentName)}
                                                className="myClassname"
                                                display="initial"
                                                position="relative" />
                                          );
                                        })}
                                    </div>
                                  ) : ('')
                                }
                                {/* </p> */}
                              </Grid>
                            ) : ('')
                          }


                        </Grid>
                        {
                          this.state.children && this.state.children.map((l) => {
                            return <Grid container spacing={2} className="gridcontainer getstartedsection mt-15px getinfolistholder" onClick={() => this.handleContentClick(l)}>
                              <Grid item xs={4}>
                                <p className="zero"> <img className="cmsimage" src={(l?.contentList.length > 0 && l?.contentList[0] && l?.contentList[0]?.logoURL) ? l?.contentList[0]?.logoURL : imgUrl.cmsplaceholder} /></p>
                              </Grid>
                              <Grid item xs={8} className="getinforightcolumn">
                                <p className="getinfolisttitle">{l?.contentName}</p>
                                {/* <p className="postshortdesc">{l.contentList.length > 0 ? l.contentList[0]?.shortDesc : ''}</p> */}
                                <Grid container spacing={2} className="gridcontainer">
                                  {
                                    l?.contentList[0]?.sourceLabel ? (
                                      <Grid item xs={4} className="tagdetailholder">
                                        <a className="sourcetext">{t("Source") + (": ") + l?.contentList[0]?.sourceLabel}</a>
                                        <RemoveIcon></RemoveIcon>
                                      </Grid>
                                    ) : ("")
                                  }

                                  <Grid item xs={8} className="sourcedetailholder">
                                    <Grid container spacing={2} className="gridcontainer">
                                      {/* <Grid item xs={5} className="likesholder" onClick={(e) => this.onLikeUnlike(e, l)}> */}
                                      <Grid item xs={5} className="likesholder">

                                        {
                                          l?.isLiked == true ? (
                                            <FavoriteIcon></FavoriteIcon>
                                          ) : (
                                            <FavoriteBorderIcon></FavoriteBorderIcon>
                                          )
                                        }
                                        <a className="liketext">{(l?.totalLikes ? l?.totalLikes : 0) + t(" Likes")}</a>
                                      </Grid>

                                      <Grid item xs={7} className="likesholder">
                                        <ChatBubbleOutlineIcon></ChatBubbleOutlineIcon>
                                        <a className="liketext">{(l?.totalComments ? l?.totalComments : 0) + t(" Comments")}</a>
                                      </Grid>
                                    </Grid>
                                  </Grid>
                                </Grid>

                              </Grid>
                            </Grid>
                          })
                        }
                      </>
                      :
                      <Grid container spacing={2} className="gridcontainer getstartedsection mt-15px getinfolistholder">
                        {this && this.state && this.state?.content && this.state?.content?.contentList ? (
                          <Grid item xs={12}>
                            {/* <p className="zero"> <img className="cardcoverimg" src={this.state?.content.contentList[0].backgroundImage ? this.state?.content.contentList[0].backgroundImage : (this.state?.content.contentList[0].logoURL ? this.state?.content.contentList[0].logoURL : imgUrl.cmsplaceholder)} /></p> */}
                            <p className="zero"> <img className="cardcoverimg" src={this.state?.content?.contentList[0]?.logoURL ? this.state?.content?.contentList[0]?.logoURL : (this.state?.content?.contentList[0]?.backgroundImage ? this.state?.content?.contentList[0]?.backgroundImage : imgUrl.cmsplaceholder)} /></p>
                          </Grid>
                        ) : ('')
                        }
                        {
                          this && this.state && this.state?.content && this.state?.content?.contentList ? (
                            <Grid item xs={12} className="getinforightcolumn">
                              <p className="getinfolisttitle">{this.state?.content ? this.state?.content?.contentName : null}</p>
                              <Grid container spacing={2} className="gridcontainer">
                                {
                                  this.state?.content?.contentList[0]?.sourceLabel ? (
                                    <Grid item xs={4} className="tagdetailholder">
                                      <a className="sourcetext">{t("Source") + (": ") + this.state?.content?.contentList[0]?.sourceLabel}</a>
                                      <RemoveIcon></RemoveIcon>
                                    </Grid>
                                  ) : ("")
                                }

                                <Grid item xs={12} className="sourcedetailholder">
                                  <Grid container spacing={2} className="gridcontainer">
                                    {
                                      this.state?.content ? (
                                        <Grid item xs={4} className="likesholder" onClick={(e) => this.onLikeUnlike(e, this.state?.content)}>

                                          {
                                            this.state?.content?.isLiked == true ? (
                                              <FavoriteIcon></FavoriteIcon>
                                            ) : (
                                              <FavoriteBorderIcon></FavoriteBorderIcon>
                                            )
                                          }
                                          <a className="liketext">{(this.state?.content?.totalLikes ? this.state?.content?.totalLikes : 0) + t(" Likes")}</a>
                                        </Grid>
                                      ) : ('')
                                    }
                                    {
                                      this.state?.content ? (
                                        <Grid item xs={8} className="likesholder">
                                          <ChatBubbleOutlineIcon></ChatBubbleOutlineIcon>
                                          <a className="liketext">{(this.state?.content?.totalComments ? this.state?.content?.totalComments : 0) + t(" Comments")}</a>
                                        </Grid>
                                      ) : ('')
                                    }
                                  </Grid>
                                </Grid>
                              </Grid>
                              {/* <p > */}
                              {
                                this.state?.content ? (
                                  // <div className="postdesc" dangerouslySetInnerHTML={{ __html: this.state?.content.contentList[0].description }} />
                                  <div className="gklistdetails-root gk_bottomsheet_desc_text">
                                    {knowledgeObj?.contentList &&
                                      knowledgeObj?.contentList.length > 0 &&
                                      knowledgeObj?.contentList[0]?.infographics &&
                                      knowledgeObj?.contentList[0]?.infographics?.video &&
                                      knowledgeObj?.contentList[0]?.infographics?.video.length > 0 && (
                                        <div className="text-center championvideobig championimge">
                                          <Slider {...settings} className="slider">
                                            {
                                              knowledgeObj?.contentList[0]?.infographics?.video.map((url, key) => {
                                                var controflg = knowledgeObj?.contentList[0]?.infographics?.video[key].includes('vimeo')
                                                return (
                                                  <ReactPlayer
                                                    url={knowledgeObj?.contentList[0]?.infographics?.video[key]}
                                                    width={"100%"}
                                                    height={200}
                                                    style={{ marginTop: "0px" }}
                                                    playing={this.state.videoFlag[key]}
                                                    onPlay={() => this.onPlay(key)}
                                                    onPause={() => this.onPause(key)}
                                                    controls={controflg}
                                                  />
                                                )
                                              }
                                              )}
                                          </Slider>
                                        </div>
                                      )
                                    }

                                    {knowledgeObj?.contentList &&
                                      knowledgeObj?.contentList.length > 0 &&
                                      knowledgeObj?.contentList[0]?.infographics &&
                                      knowledgeObj?.contentList[0]?.infographics?.image &&
                                      knowledgeObj?.contentList[0]?.infographics?.image.length > 0 && (
                                        <div className="text-center championvideobig championimge">
                                          <Slider {...settings} className="slider">
                                            {
                                              knowledgeObj?.contentList[0]?.infographics?.image.map(
                                                (url, key) => {
                                                  let iurl = this.getHttpsUrl(knowledgeObj?.contentList[0]?.infographics?.image[key])
                                                  return (<img src={iurl} className="" />)
                                                }
                                              )}
                                          </Slider>
                                        </div>
                                      )
                                    }
<div dangerouslySetInnerHTML={{ __html: knowledgeObj?.contentList[0]?.description ? knowledgeObj?.contentList[0]?.description : knowledgeObj?.contentList[0]?.shortDesc }} />                                    {knowledgeObj.contentList &&
                                      knowledgeObj?.contentList.length > 0 &&
                                      knowledgeObj?.contentList[0]?.infographics &&
                                      Object.keys(knowledgeObj?.contentList[0]?.infographics).length >
                                      0 &&
                                      knowledgeObj?.contentList[0]?.infographics?.pdf &&
                                      knowledgeObj?.contentList[0]?.infographics?.pdf.length > 0 &&
                                      knowledgeObj?.contentList[0]?.infographics?.pdf.map((pdf) => {
                                        return (
                                          window.cordova ?
                                            <Button variant="contained" onClick={() => this.openPdf(pdf)}>{t('Open Pdf')}</Button> :
                                            <Iframe url={pdf}
                                              width={"100%"}
                                              height="450px"
                                              id={removeSpacetoLowerCase(knowledgeObj?.contentName)}
                                              className="myClassname"
                                              display="initial"
                                              position="relative" />
                                        );
                                      })}
                                  </div>
                                ) : ('')
                              }
                              {/* </p> */}
                            </Grid>
                          ) : ('')
                        }


                      </Grid>
                    }




                  </div>
                </Grid>
                <Grid container spacing={2} className="gridcontainer commentssection">
                  <div className="w-100 getstartedholder pt-0px">
                    <Grid container spacing={2} className="gridcontainer getstartedsection mt-15px">
                      <Grid item xs={6} className="pt-0px">
                        <p className="commentstitle">{t("Comments")}</p>
                      </Grid>
                      <Grid item xs={6} onClick={() => this.handleShowMoreComments(0)} className="pt-0px">
                        <p className="viewalltext">{t("Show more comments")}
                          {this.state?.collapseflag[0] ? <ExpandLess /> : <ExpandMore />}
                        </p>
                      </Grid>
                    </Grid>

                    {/* <Grid container spacing={2} className="gridcontainer getstartedsection mt-15px getinfolistholder border-none">
                <Grid item xs={1}>
                  <p className="zero"> <img className="" src={imgUrl.chat1} /></p>
                </Grid>
                <Grid item xs={11} className="getinforightcolumn">
                  <p className="chatcommenttext">Information such as this should be shared widely...</p>



                </Grid>


              </Grid>
              <Grid container spacing={2} className="gridcontainer getstartedsection mt-0px getinfolistholder border-none">
                <Grid item xs={1} className="pt-0px">
                  <p className="zero"> <img className="" src={imgUrl.chat1} /></p>
                </Grid>
                <Grid item xs={11} className="getinforightcolumn pt-0px">
                  <p className="chatcommenttext">Information such as this should be shared widely...</p>



                </Grid>


              </Grid> */}

                    <Grid item xs={12} className="text-center">
                      <Grid container spacing={3} className="gridcontainer white_bg">
                        <Grid item xs={10} className="text-left">
                          <p className="zero chatmsgtextboxholder">
                            <TextField
                              id="standard-basic"
                              label=""
                              placeholder={t("Add your comments")}
                              helperText=""
                              disabled={!navigator.onLine}
                              value={this.state.comment}
                              onChange={this.handleTextAreaChange}
                              style={{ 'margin-top': '5px' }}
                            />
                          </p>
                        </Grid>

                        <Grid item xs={2} className="text-center hospitaliconholder color-darkblue">
                          <IconButton
                            edge="start"
                            className="menubtn"
                            color="inherit"
                            aria-label="menu"
                            disabled={this.state.isButtonDisabled || !navigator.onLine}
                            onClick={() => this.addCommentToContent()}
                          >
                            <SendIcon />
                          </IconButton>
                        </Grid>
                      </Grid>
                    </Grid>
                    {this.state && this.state?.commentList && this.state?.commentList.length > 0 && (
                      <>
                        <div className="posticoncontainer commentsholder">
                          <p className="postinfo hide">{t('Comments')}</p>
                          <CommentList commentList={this.state?.commentList} islimit={true} />
                        </div>
                      </>
                    )}
                    <Collapse in={this.state?.collapseflag[0]} timeout="auto" unmountOnExit>
                      {this.state && this.state?.commentList && this.state?.commentList.length > 0 ? (
                        <div className="posticoncontainer commentsholder">
                          <p className="postinfo hide">{t('Comments')}</p>
                          <CommentList commentList={this.state?.commentList} />
                        </div>
                      ) : (
                        <Grid item xs={12} className="getinforightcolumn pt-0px">
                          <p className="chatcommenttext">{t("No Comments Found")}</p>
                        </Grid>
                      )}
                    </Collapse>

                    {/* <Grid container spacing={2} className="gridcontainer getstartedsection mt-15px">
                <Grid item xs={12} className=" mt-5px">
                  <p className="zero">
                    <button className="addcommentbtn">{t("Add comment")}</button>
                  </p>
                </Grid>
              </Grid> */}


                  </div>

                  <DialogBoxTextArea
                    open={this.state.dialogBoxIsOpen}
                    closeDialog={() => this.toggleDialogBox(false)}
                    onSubmit={(content) => this.addCommentToContent(content)}
                  />
                </Grid>
                <Grid container spacing={2} className="gridcontainer recarticlesection">
                  <div className="w-100 getstartedholder">
                    <Grid container spacing={2} className="gridcontainer getstartedsection mt-15px">
                      <Grid item xs={12}>
                        <p className="recarticletitle">{t("Recommended articles")}</p>
                      </Grid>
                    </Grid>
                    {
                      this.state?.siblings && this.state?.siblings?.slice(0, 3).map((l) => {
                        return <Grid container spacing={2} className="gridcontainer getstartedsection mt-15px getinfolistholder" onClick={() => this.handleRecClick(l)}>
                          <Grid item xs={4}>
                            <p className="zero"> <img className="cmsimage" src={l?.contentList && l?.contentList[0] && l?.contentList[0]?.logoURL ? l?.contentList[0]?.logoURL : imgUrl.cmsplaceholder} /></p>
                          </Grid>
                          <Grid item xs={8} className="getinforightcolumn">
                            <p className="getinfolisttitle">{l?.contentName}</p>
                            {/* <p className="postshortdesc">{l?.contentList.length > 0 ? l?.contentList[0]?.shortDesc : l?.contentList[0]?.description}</p> */}
                            <div className="postshortdesc" dangerouslySetInnerHTML={{ __html: l?.contentList.length > 0 ? l?.contentList[0]?.shortDesc : l?.contentList[0]?.description }} />
                            <Grid container spacing={2} className="gridcontainer">
                              {/* <Grid item xs={4} className="tagdetailholder"> */}
                              {/* {
                            l.contentList[0]?.sourceLabel ? (
                              <Grid item xs={4} className="tagdetailholder">
                                <a className="sourcetext">{t("Source") + (": ") + l.contentList[0].sourceLabel}</a>
                                <RemoveIcon></RemoveIcon>
                              </Grid>
                            ) : ("")
                          } */}
                              {/* </Grid> */}

                              <Grid item xs={12} className="sourcedetailholder">
                                <Grid container spacing={2} className="gridcontainer">
                                  <Grid item xs={5} className="likesholder">

                                    {
                                      l.isLiked == true ? (
                                        <FavoriteIcon></FavoriteIcon>
                                      ) : (
                                        <FavoriteBorderIcon></FavoriteBorderIcon>
                                      )
                                    }
                                    <a className="liketext">{(l?.totalLikes ? l?.totalLikes : 0) + t(" Likes")}</a>
                                  </Grid>

                                  <Grid item xs={7} className="likesholder">
                                    <ChatBubbleOutlineIcon></ChatBubbleOutlineIcon>
                                    <a className="liketext">{(l?.totalComments ? l?.totalComments : 0) + t(" Comments")}</a>
                                  </Grid>
                                </Grid>
                              </Grid>
                            </Grid>

                          </Grid>


                        </Grid>
                      })}



                  </div>
                </Grid>



                {/* <Fab color="" aria-label="add" className="botfabbtn">
            <img className="stoptblogoimg" src={imgUrl.boticon} />
          </Fab> */}
                <WhatsappFunComp></WhatsappFunComp>
              </div>
              {/* <div className="bottommenudiv">
        <Grid container spacing={2} className="gridcontainer">
          <div className=" w-100">
          <Grid container spacing={2} className="gridcontainer menuholder">
          <Grid item xs>
          <img className="stoptblogoimg" src={imgUrl.homeiconblack} />
          <a className="botmenulink ">Home</a>
          </Grid>
         
          <Grid item xs>
          <img className="stoptblogoimg" src={imgUrl.chaticon} />
          <a className="botmenulink">Chats</a>
          </Grid>
          <Grid item xs>
          <img className="stoptblogoimg" src={imgUrl.mapicon} />
          <a className="botmenulink">Access</a>
          </Grid>
          <Grid item xs>
          <img className="stoptblogoimg" src={imgUrl.reporticon} />
          <a className="botmenulink">Report</a>
          </Grid>
          <Grid item xs>
          <img className="stoptblogoimg" src={imgUrl.moreiconorange} />
          <a className="botmenulink active">More</a>
          </Grid>
          </Grid>
         
          </div>
        </Grid>
        </div> */}
            </div>}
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
    selectedComponentObj: {},
  };
};

const transContentPrev = withTranslation()(Contentprev);
const routeContentPrev = withRouter(transContentPrev);
export default connect(mapStateToProps, { setLangID, setSelectedComponentObject })(routeContentPrev);
