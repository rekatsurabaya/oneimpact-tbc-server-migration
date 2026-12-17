import React, { Component } from "react";
import { withRouter } from "react-router-dom";
import { withTranslation } from "react-i18next";
import { auth } from "../../service/firebase";
import { connect } from "react-redux";
import ReactPlayer from "react-player";
import Grid from "@material-ui/core/Grid";
import ChatBubbleOutlineIcon from "@material-ui/icons/ChatBubbleOutline";
import ThumbUpAltIcon from "@material-ui/icons/ThumbUpAlt";
import Link from "@material-ui/core/Link";
import Services from "../../api/api";
import Knowledge from "./Knowledge";
import KnowledgeChildCard from "./KnowledgeChildCard";
import DialogBoxTextArea from "../DialogBox/DialogBoxTextArea";
import DialogBoxShareOnSocialMedia from "../DialogBox/DialogBoxShareOnSocialMedia";
import CommentList from "../Comment/CommentList";
import Slider from "react-slick";
import OffileDb from '../../config/pouchDB';
import { gaLogEvent, gaLogScreen } from "../../helpers/analytics";
import SendIcon from '@material-ui/icons/Send';
import Button from '@material-ui/core/Button';
import TextField from "@material-ui/core/TextField";
import {
  setBottomNavComponentObject,
  partialSetSelectedComponentObject,
  setcomponentbgcolor
} from "../../redux/actions/appActions";
import { getLsData, setLsData } from "../../service/lsencryption";
import { logError } from "../../helpers/auth";
class knowledgeDetail extends Component {
  constructor(props) {
    super(props);

    this.state = {
      isLoading: false,
      isLiked: false,
      totalLikes: null,
      totalComments: null,
      islikedflag: false,
      dialogBoxIsOpen: false,
      socialDialogBoxIsOpen: false,
      commentList: [],
      isPlay: false,
      currentVideoSlide: 0,
      videoFlag: [],
      comment: ''
    };
    this.nextClick = this.nextClick.bind(this);
    this.afterChange = this.afterChange.bind(this);
    this.onPlay = this.onPlay.bind(this);
    this.onPause = this.onPause.bind(this);
    this.getParentApiData = this.getParentApiData.bind(this);
    this.handleTextAreaChange = this.handleTextAreaChange.bind(this);
  }

  componentDidMount() {
    // console.log("islikedvalueeeee>>>>>>>",this.state.isLiked,this.props.location.islikedval)
    gaLogEvent("Knowledge details", '', '');
    gaLogScreen("KnowledgeDetails");
    OffileDb.setDatabase()
    console.log(this.props.location)
    if (!this.props.location.state) {
      this.props.history.push("/layout");
    }

    const { state } = { ...this.props.location };
    // const { state } = { ...location };

    if (!state) {
      return;
    }
    console.log("state",this.props)

    this.loadApidata(state);
    this.setState({
      totalLikes: state.totalLikes,
      isLiked: this.props.location.islikedval && this.props.location.islikedval.finalvalue ? this.props.location.islikedval.finalvalue : state.islikedflag,
      totalComments: state.totalComments,
    });
    this.createVideoObj(state);
    this.getContentWiseComments(state);
    var that = this;
  }

  loadApidata(contentobj){
    const { state } = { ...this.props.location };
    let param = {
      communityId: this.props.communityuid,
      contentIds: [1,contentobj.contentId],
      userId: getLsData("obj").userId,
    }
    console.log("getContentLikeDataByUserId",param)
    Services.getContentLikeDataByUserId(param).then((res) => {
      try {
        if (res.data && res.data.status == 200) {
          var values = [];
          OffileDb.setData('getcontentlikedatabyuserid-' + state.parentID, res.data.data.contentLikeData)
          values.push(Object(res.data.data.contentLikeData))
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
              if(x == contentobj.contentId){
                console.log(x,contentobj.contentId,final[0][x])
                this.setState({
                  islikedflag: final[0][x],
                  // isLiked: this.state.islikedflag
                })
               }
            })
          }) 
          console.log('islikedflag::',this.state.islikedflag)        
        }
      } catch (err) {
        console.log("err::", err)
        var errorObj = {
          component: 'KnowledgeDetail',
          method: 'loadApidata',
          error: err
        }
        logError(errorObj);
      }
    });
  }

  getContentWiseComments(contentobj) {
    this.loadOfflineData(contentobj)
    if (navigator.onLine) {
      let params = {
        communityId: this.props.communityuid,
        contentId: contentobj.contentId,
        // languageId: this.props.langId,
      };
      var dbid = 'KnowledgeComment-' + contentobj.contentId
      Services.getContentWiseComments(params).then((res) => {
        try {
          if (res.data.status == 200) {
            this.setState({
              commentList: res.data.data,
            });
            OffileDb.setData(dbid, res.data.data)
          }
        } catch (err) {
          console.log("err::", err)
          var errorObj = {
            component: 'KnowledgeDetail',
            method: 'getContentWiseComments',
            error: err
          }
          logError(errorObj);
        }
      })
        .catch((err) => {
          console.error("err>>", err);
        });
    }
  }

  loadOfflineData(contentobj) {
    var that = this
    const { state } = { ...this.props.location };
    var dbid = 'KnowledgeComment-' + contentobj.contentId
    OffileDb.getData(dbid).then(function (result) {
      if (!result.status && result.status != 404) {
        that.setState({
          commentList: result.data,
        });
      }
    });
    OffileDb.getData('getcontentlikedatabyuserid-' + state.parentID).then(function (result) {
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
                if(x == contentobj.contentId){
                  console.log(x,contentobj.contentId,final[0][x])
                  that.setState({
                    islikedflag: final[0][x],
                    // isLiked: that.state.islikedflag
                  })
                 }
              })
            }) 
            console.log('islikedflag::',that.state.islikedflag)        
          
        } catch (err) {
          console.log("err::", err)
          var errorObj = {
            component: 'KnowledgeDetail',
            method: 'loadOfflineData',
            error: err
          }
          logError(errorObj);
        }
      }
    });
  }

  addComment() {
    this.setState({
      dialogBoxIsOpen: true,
    });
  }

  onLikeUnlike(contentobj) {
    if (this.state.isLiked) {
      this.unlikeContent(contentobj);
    } else {
      this.likeContent(contentobj);
    }
  }

  likeContent(contentobj) {
    let params = {
      communityId: this.props.communityuid,
      contentId: contentobj.contentId,
      isLiked: true,
      contentName: contentobj.contentName,
      profileLink: "",
      userId: getLsData("obj").userId,
      userName: "",
      languageId: this.props.langId,
    };
    Services.likeContent(params).then((res) => {
      try {
        if (res.data.status == 200) {
          this.setState({
            // totalLikes: res.data.data.totalLikes,
            isLiked: true,
            islikedflag: true,
          });
          this.getParentApiData(params.contentId)

        }
      } catch (err) {
        console.log("err::", err)
        var errorObj = {
          component: 'KnowledgeDetail',
          method: 'likeContent',
          error: err
        }
        logError(errorObj);
      }
    });
  }

  unlikeContent(contentobj) {

    let params = {
      communityId: this.props.communityuid,
      contentId: contentobj.contentId,
      contentName: contentobj.contentName,
      profileLink: "",
      isLiked: false,
      userId: getLsData("obj").userId,
      userName: "",
      languageId: this.props.langId,
    };
    Services.unlikeContent(params).then((res) => {
      try {
        if (res.data.status == 200) {
          this.setState({
            // totalLikes: res.data.data.totalLikes,
            isLiked: false,
            islikedflag: false,
          });
          this.getParentApiData(params.contentId)

        }
      } catch (err) {
        console.log("err::", err)
        var errorObj = {
          component: 'KnowledgeDetail',
          method: 'unlikeContent',
          error: err
        }
        logError(errorObj);
      }
    });
  }

  addCommentToContent(contentobj, comment) {
    let user = auth().currentUser
    let params = {
      comment: comment,
      communityId: this.props.communityuid,
      contentId: contentobj.contentId,
      contentName: contentobj.contentName,
      profileLink: "",
      userId: getLsData("obj").userId,
      userName: user != null ? user.displayName : '',
      languageId: this.props.langId,
    };
    console.log(params)
    Services.addCommentToContent(params).then((res) => {
      try {
        if (res.data.status == 200) {
          this.setState(
            {
              dialogBoxIsOpen: false,
              // totalComments: res.data.data.totalComments,
              comment:''
            },
            () => {
              this.getContentWiseComments(contentobj);
              this.getParentApiData(params.contentId)

            }
          );
        }
      } catch (err) {
        console.log("err::", err)
        var errorObj = {
          component: 'KnowledgeDetail',
          method: 'addCommentToContent',
          error: err
        }
        logError(errorObj);
      }
    });
  }

  getParentApiData(childcontentid) {
    const { state } = { ...this.props.location };
    console.log(state)
    if (navigator.onLine && state.parentID) {
      var contentId =state.parentID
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
                if(x == childcontentid){
                  console.log(x,childcontentid,final[0][x])
                  this.setState({
                    islikedflag: final[0][x],
                    // isLiked: this.state.islikedflag
                  })
                 }
              })
            }) 
            console.log('islikedflag::',this.state.islikedflag)        
          }
        } catch (err) {
          console.log("err::", err)
          var errorObj = {
            component: 'KnowledgeDetail',
            method: 'getParentApiData',
            error: err
          }
          logError(errorObj);
        }
      });
      Services.getRoleWiseContent(params,'slowinternet').then((res) => {
        try {
          if (res.data.status == 200) {
            OffileDb.setData(state.parentKey+state.parentID, res.data.data)
            var childata = [];
            res.data.data.childs.map((obj) => {
              if(obj.contentId == childcontentid){
                childata.push(obj)
              }
            })
            console.log("childata",childata)
            this.setState({
              totalLikes: childata[0].totalLikes,
              // isLiked: false,
              totalComments: childata[0].totalComments,
            });          }
        } catch (err) {
          console.log("err::", err)
          var errorObj = {
            component: 'KnowledgeDetail',
            method: 'getParentApiData',
            error: err
          }
          logError(errorObj);
        }
      });
    }
  }

  toggleDialogBox(status) {
    this.setState({
      dialogBoxIsOpen: status,
    });
  }

  toggleSocialDialogBox(status) {
    this.setState({
      socialDialogBoxIsOpen: status,
    });
  }


  createVideoObj(state) {
     console.log("state",state)
    if (state.contentList &&
      state.contentList.length > 0 &&
      state.contentList[0].infographics &&
      state.contentList[0].infographics.video &&
      state.contentList[0].infographics.video.length > 0) {
      var len = state.contentList[0].infographics.video.length
      this.setState({ videoFlag: Array(len).fill(false) })
    }
  }

  nextClick(e) {
    var arr = this.state.videoFlag
    arr[e] = false;
    this.setState({
      videoFlag: arr
    })
  }

  afterChange(current) {
    // console.log(current)
    //console.log(this.state.videoFlag)
    // this.setState({
    //   currentVideoSlide: current,
    //   isPlay:false
    // })
  }

  onPlay(key) {
    var arr = this.state.videoFlag
    arr[key] = true;
    this.setState({
      videoFlag: arr
    })
    //this.setState({isPlay: true})
  }


  onPause(key) {
    var arr = this.state.videoFlag
    arr[key] = false;
    this.setState({
      videoFlag: arr
    })
    //this.setState({isPlay: false})
  }

  gotoGetAccess() {
    let getNearmeObj = {
      name: "Nearme",
      id: 2,
      path: "nearme",
    };

    let bgcolor = this.getcomponetColor('nearme')
    this.props.setcomponentbgcolor(bgcolor)
    setLsData('componentbgcolor', bgcolor)
    this.props.setBottomNavComponentObject(getNearmeObj);
    this.props.partialSetSelectedComponentObject(getNearmeObj);
    this.props.history.push({
      pathname: "/layout/nearme",
      state: this.props.knowledgeObj,
    });
  }

  gotoGetInvolved() {
    let getInvolvedObj = {
      name: "Services",
      id: 6,
      path: "services",
    };

    this.props.setBottomNavComponentObject(getInvolvedObj);
    this.props.partialSetSelectedComponentObject(getInvolvedObj);
    let bgcolor = this.getcomponetColor('services')
    setLsData('componentbgcolor', bgcolor)
    this.props.setcomponentbgcolor(bgcolor)
    this.props.history.push("/layout/Services");
  }

  gotoGetConnected() {
    let getConnectedObj = {
      name: "peerchat",
      id: 5,
      path: "peerchat",
    };

    this.props.setBottomNavComponentObject(getConnectedObj);
    this.props.partialSetSelectedComponentObject(getConnectedObj);
    let bgcolor = this.getcomponetColor('peerchat')
    setLsData('componentbgcolor', bgcolor)
    this.props.setcomponentbgcolor(bgcolor)
    this.props.history.push("/layout/peerchat");
  }

  getcomponetColor(linkpath) {
    var menulist = getLsData("menuList");
    if (menulist) {
      var obj = menulist.filter(obj => obj.path == linkpath);
      if (obj && obj.length > 0) {
        return obj[0].layout.componentbgcolor
      }
    }
  }

  preventDefault = (event) => event.preventDefault();

  getHttpsUrl(iconurl) {
    var spliurtl = iconurl.split("://")
    let myUrl = null;
    if(spliurtl){
      myUrl = spliurtl.length > 1 ? "https://" + spliurtl[1] : "https://" + spliurtl[0];
    }
    return myUrl;
  }

  handleTextAreaChange(event) {
    console.log("event", event)
    this.setState({
      comment: event.target.value
    })
  }

  render() {
    const { state } = { ...this.props.location };
    const { t } = this.props;
    const { templateID } = this.props;
    var compcolor = getLsData('componentbgcolor')
    let colorStyles = templateID == 3 ? { background: compcolor } : {};
    // let bgStyles = templateID == 2 ? { backgroundImage: `url(${state.contentList[0].backgroundImage})` } : {};
    let fillStyles = templateID == 3 ? { fill: compcolor } : {};
    var menulist = getLsData("menuList")
    // const { state } = { ...location };
    if (!state) {
      this.props.history.push("/layout/getknowledgeable");
      return null;
    }


    if (state && !state.contentList) {
      return null;
    }

    if (state && state.contentList && state.contentList.length == 0) {
      return null;
    }
    var settings = {
      dots: false,
      infinite: false,
      speed: 500,
      slidesToShow: 1,
      swipeToSlide: true,
      adaptiveHeight: true,
      slidesToScroll: 1,
      fade: false,
      beforeChange: this.nextClick,
      afterChange: this.afterChange,
    };
    return (
      <div className="gk-page getknowledge-page getknowledgeable_page">

        {
          templateID == 3 && (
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

        <div className="gridcontainer bg-knowledge">
          {/* style={bgStyles} */}
          <Grid
            container
            spacing={3}
            className="gridcontainer bg-knowledge-tab"
          >
            <Grid item xs={12} className="gkdivcontent zero knowledge-detail">
              {
                templateID == 3 && navigator.onLine && <div className="infolinkcontainer content-detail-action d-flex">
                  <Link onClick={() => this.addComment(state)}>
                    <ChatBubbleOutlineIcon />
                    <span className="likecountholder">
                      {this.state.totalComments}
                    </span>
                  </Link>
                  <Link
                    className={this.state.isLiked ? "active" : ""}
                    onClick={() => this.onLikeUnlike(state)}
                  >
                    <ThumbUpAltIcon />
                    <span className="likecountholder">
                      {this.state.totalLikes}
                    </span>
                  </Link>
                </div>
              }

              <div className="scrollablepost" id="scrollablepost">
                <div className="infodetailedpostcontainer" style={templateID == 3 ? { background: "white" } : {}}>
                  {
                    templateID == 3 && state.contentList[0].logoURL ? (
                      <div className="avatarholder">
                        <p className="zero text-center">
                          <img className="oneimpactlogoimg" src={this.getHttpsUrl(state.contentList[0].logoURL)} />
                        </p>
                      </div>) : ('')
                  }
                  {
                    <div className="postcontainer">
                      <p className="posttitle mt-0 font-rubik text-center" style={{ color: this.props.componentbgcolor }}>{state.contentList[0].title}</p>
                      <p className="postinfo">{state.contentList[0].shortDesc}</p>
                      {
                        templateID == 1 && navigator.onLine && <div className="infolinkcontainer content-detail-action d-flex">
                          <Link >
                            <ChatBubbleOutlineIcon />
                            <span className="likecountholder">
                              {this.state.totalComments}
                            </span>
                          </Link>
                          <Link
                            className={this.state.isLiked ? "active" : ""}
                            onClick={() => this.onLikeUnlike(state)}
                          >
                            <ThumbUpAltIcon />
                            <span className="likecountholder">
                              {this.state.totalLikes}
                            </span>
                          </Link>
                        </div>
                      }
                      <p className="postinfo">
                        <div dangerouslySetInnerHTML={{ __html: state.contentList[0].description }} />
                      </p>
                      <p className="infoupdatedate">
                        {state.contentList[0].date}
                      </p>
                    </div>
                  }

                  <div className="postcontainer">
                    <div className="row">
                      {state.contentList &&
                        state.contentList.length > 0 &&
                        state.contentList[0].infographics &&
                        state.contentList[0].infographics.redirect &&
                        state.contentList[0].infographics.redirect.length > 0 &&
                        state.contentList[0].infographics.redirect.map(
                          (url, idx) => {
                            return (
                              <div className="col-12 mb-10px">
                                {idx == 0 ?
                                  <label className="redirect-url">Website : </label>
                                  :
                                  <label className="redirect-url">Facebook : </label>
                                }
                                <Link
                                  className="redirect-url"
                                  href={url}
                                  onClick={() => this.preventDefault}
                                >
                                  {url}
                                </Link>
                              </div>
                            );
                          }
                        )}
                    </div>
                  </div>
                </div>


                <div>

                  {state.contentList &&
                    state.contentList.length > 0 &&
                    state.contentList[0].infographics &&
                    state.contentList[0].infographics.video &&
                    state.contentList[0].infographics.video.length > 0 && (
                      <div className="text-center championvideobig">
                        <Slider {...settings} className="slider">
                          {
                            state.contentList[0].infographics.video.map(
                              (url, key) => {
                                var controflg = state.contentList[0].infographics.video[key].includes('vimeo')
                                return (
                                  <ReactPlayer
                                    url={state.contentList[0].infographics.video[key]}
                                    width={"100%"}
                                    height={200}
                                    playsinline={true}
                                    style={{ marginTop: "0px" }}
                                    playing={this.state.videoFlag[key]}
                                    onPlay={() => this.onPlay(key)}
                                    onPause={() => this.onPause(key)}
                                    controls={true}
                                  />
                                )
                              }
                            )}
                        </Slider>
                      </div>
                    )
                  }
                  {state.contentList &&
                    state.contentList.length > 0 &&
                    state.contentList[0].infographics &&
                    state.contentList[0].infographics.image &&
                    state.contentList[0].infographics.image.length > 0 && (
                      <div className="text-center championvideobig">
                        <Slider {...settings} className="slider">
                          {
                            state.contentList[0].infographics.image.map(
                              (url, key) => {
                                return (<img
                                  src={state.contentList[0].infographics.image[key]}
                                  width={"100%"}
                                  height={200}
                                  light={true}
                                  style={{ marginTop: "0px" }}
                                />)
                              }
                            )
                          }

                        </Slider>
                      </div>
                    )
                  }
                </div>

                <div className="knowledge-accordian-row">
                  {/* {state.hasChild && (templateID == 1 ? <KnowledgeChildCard parentKnowledgeObj={state} /> : <Knowledge parentKnowledgeObj={state} />)} */}
                  {state.hasChild && (templateID == 1 ? <KnowledgeChildCard parentKnowledgeObj={state} /> : <KnowledgeChildCard parentKnowledgeObj={state} />)}
                </div>
                {/* <div className="posticoncontainer" style={templateID == 2 ? { background: "white" } : {}}>
                  <p className="postinfo">
                    <Trans> {t("Click the icon below to access all TB care and support services")} </Trans>

                  </p>
                  <div className="subnavcontainer" style={{ display: "flex" }}>
                    {
                      menulist.filter(obj => obj.isactive && obj.visible && obj.path == "nearme").length > 0 && (
                        <p className="mapiconcontainer" onClick={() => this.gotoGetAccess()}>
                          <img className="img-fluid" src={imgUrl.neame} />
                  
                          <span><Trans> {t("Get Access")} </Trans></span>
                        </p>
                      )
                    }

                    {
                      menulist.filter(obj => obj.isactive && obj.visible && obj.path == "peerchat").length > 0 && (
                        <p className="mapiconcontainer" onClick={() => this.gotoGetConnected()}>
                          <img className="img-fluid" src={imgUrl.chaticon} />
                      
                          <span><Trans> {t("Get Connected")} </Trans></span>
                        </p>
                      )
                    }

                    {
                      menulist.filter(obj => obj.isactive && obj.visible && obj.path == "services").length > 0 && (
                        <p className="mapiconcontainer" onClick={() => this.gotoGetInvolved()} >
                          <img className="img-fluid" src={imgUrl.servicesicon} />
                      
                          <span><Trans> {t("Get Involved")} </Trans></span>
                        </p>
                      )
                    }
                  </div>
                </div> */}
                {
                  templateID == 1 && navigator.onLine && <div className="commentText border-top-grey border-bottom-grey">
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
                          value={this.state.comment}
                          onChange={(event) => this.handleTextAreaChange(event)}
                        />
                      </Grid>
                      <Grid item xs={2} className="getinfocommentbutton pl-0 text-center">
                        <Button
                          variant="contained"
                          color="primary"
                          disableElevation
                          onClick={() => this.addCommentToContent(state, this.state.comment)}
                          className="commentsend_btn"
                        >
                          <SendIcon />
                        </Button>
                      </Grid>
                    </Grid>
                  </div>
                }
                {this.state && this.state.commentList && this.state.commentList.length > 0 && (
                  <div className="posticoncontainer">
                    <p className="postinfo">{t('Comments')}</p>
                    <CommentList commentList={this.state.commentList} />
                  </div>
                )}
              </div>
            </Grid>
          </Grid>
          <DialogBoxTextArea
            open={this.state.dialogBoxIsOpen}
            closeDialog={() => this.toggleDialogBox(false)}
            onSubmit={(content) => this.addCommentToContent(state, content)}
          />
          <DialogBoxShareOnSocialMedia
            open={this.state.socialDialogBoxIsOpen}
            contentObj={state}
            closeDialog={() => this.toggleSocialDialogBox(false)}
          />
        </div >
        {/* <AiBot /> */}
      </div >
    );
  }
}

const mapStateToProps = (state) => {
  let { storeState } = state;
  return {
    templateID: getLsData('templateID') != null ? getLsData('templateID') : storeState.templateID,
    communityuid: storeState.communityId,
    langId: storeState.langId,
    componentbgcolor: storeState.componentbgcolor
  };
};

const transknowledgeDetail = withTranslation()(knowledgeDetail);
const routeknowledgeDetail = withRouter(transknowledgeDetail);
export default connect(mapStateToProps, {
  setBottomNavComponentObject,
  partialSetSelectedComponentObject,
  setcomponentbgcolor
})(routeknowledgeDetail);
