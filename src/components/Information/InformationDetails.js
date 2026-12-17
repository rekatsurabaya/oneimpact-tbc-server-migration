import React, { Component } from "react";
import { withRouter } from "react-router-dom";
import { withTranslation } from "react-i18next";
import { connect } from "react-redux";
import ReactPlayer from "react-player";
import Grid from "@material-ui/core/Grid";
import ChatBubbleOutlineIcon from "@material-ui/icons/ChatBubbleOutline";
import ThumbUpAltIcon from "@material-ui/icons/ThumbUpAlt";
import Link from "@material-ui/core/Link";
import Services from "../../api/api";
import DialogBoxTextArea from "../DialogBox/DialogBoxTextArea";
import DialogBoxShareOnSocialMedia from "../DialogBox/DialogBoxShareOnSocialMedia";
import CommentList from "../Comment/CommentList";
import Slider from "react-slick";
import OffileDb from '../../config/pouchDB';
import {setLsData, getLsData, removeLsData}  from "../../service/lsencryption";

import {
  setBottomNavComponentObject,
  partialSetSelectedComponentObject,
} from "../../redux/actions/appActions";
import { logError } from "../../helpers/auth.js";
class informationDetail extends Component {
  constructor(props) {
    super(props);

    this.state = {
      isLoading: false,
      isLiked: false,
      totalLikes: null,
      totalComments: null,
      dialogBoxIsOpen: false,
      socialDialogBoxIsOpen: false,
      commentList: [],
      isPlay: false,
      currentVideoSlide: 0,
      videoFlag: []
    };
    this.nextClick = this.nextClick.bind(this);
    this.afterChange = this.afterChange.bind(this);
    this.onPlay = this.onPlay.bind(this);
    this.onPause = this.onPause.bind(this);
  }

  componentDidMount() {
    OffileDb.setDatabase()
    
    if (!this.props.location.state) {
      this.props.history.push("/layout");
    }

    const { state } = { ...this.props.location };
    // const { state } = { ...location };

    if (!state) {
      return;
    }

    this.setState({
      totalLikes: state.totalLikes,
      isLiked: state.isLiked,
      totalComments: state.totalComments,
    });
    this.createVideoObj(state);
    this.getContentWiseComments(state);
    var that = this;
    // annyang.addCallback('resultNoMatch', function(phrases) {
    //   if(phrases != null && phrases.length > 0){
    //     console.log('Speech recognized : ' + phrases[0]);
    //     var triggerFlag = false;
    //     var triggerWords = ["view", "take me", "reveal", "display", "exhibit", "present", "choose", "pick", "select", "open", "show", "click", "direct", "navigate", "home", "buksan", "bukas", "ipakita", "go back", "Open", "play"];
    //     for(var str of triggerWords) {
    //       if(phrases[0].includes(str)){
    //           triggerFlag = true;
    //       }
    //     }
    //     if(triggerFlag === true) {
    //       if(phrases[0].includes("play first")) {
    //         var temp = that.state.videoFlag;
    //         temp[0] = true;
    //         that.setState({videoFlag:temp})
    //       }
    //     }
    //   }
    // });
  }

  getContentWiseComments(contentobj) {
    this.loadOfflineData(contentobj)
    if (navigator.onLine) {
      let params = {
        communityId: this.props.communityuid,
        contentId: contentobj.contentId,
        // languageId: this.state.langId,
      };
      var dbid = 'KnowledgeComment-' + contentobj.contentId
      Services.getContentWiseComments(params).then((res) => {
        try{
          if (res.data.status == 200) {
            this.setState({
              commentList: res.data.data,
            });
            OffileDb.setData(dbid, res.data.data)
          }
        }catch(err){
          console.log("err::", err)
          var errorObj = {
            component: 'InformationDetails',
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
    var dbid = 'KnowledgeComment-' + contentobj.contentId
    OffileDb.getData(dbid).then(function (result) {
      if (!result.status && result.status != 404) {
        that.setState({
          commentList: result.data,
        });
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
      contentName: contentobj.contentName,
      isLiked: true,
      profileLink: "",
      userId: getLsData("obj").userId,
      userName: "",
      languageId: this.state.langId,
    };
    Services.likeContent(params).then((res) => {
      try{
        if (res.data.status == 200) {
          this.setState({
            totalLikes: res.data.data.totalLikes,
            isLiked: true,
          });
        }
      }catch(err){
        console.log("err::", err)
        var errorObj = {
          component: 'InformationDetails',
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
      languageId: this.state.langId,
    };
    Services.unlikeContent(params).then((res) => {
      try{
        if (res.data.status == 200) {
          this.setState({
            totalLikes: res.data.data.totalLikes,
            isLiked: false,
          });
        }
      }catch(err){
        console.log("err::", err)
        var errorObj = {
          component: 'InformationDetails',
          method: 'unlikeContent',
          error: err
        }
        logError(errorObj);
      }
    });
  }

  addCommentToContent(contentobj, comment) {
    let params = {
      comment: comment,
      communityId: this.props.communityuid,
      contentId: contentobj.contentId,
      contentName: contentobj.contentName,
      profileLink: "",
      userId: getLsData("obj").userId,
      userName: "",
      languageId: this.state.langId,
    };
    Services.addCommentToContent(params).then((res) => {
      try{
        if (res.data.status == 200) {
          this.setState(
            {
              dialogBoxIsOpen: false,
              totalComments: res.data.data.totalComments,
            },
            () => {
              this.getContentWiseComments(contentobj);
            }
          );
        }
      }catch(err){
        console.log("err::", err)
        var errorObj = {
          component: 'InformationDetails',
          method: 'addCommentToContent',
          error: err
        }
        logError(errorObj);
      }
    });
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

    this.props.setBottomNavComponentObject(getNearmeObj);
    this.props.partialSetSelectedComponentObject(getNearmeObj);

    this.props.history.push({
      pathname: "/layout/nearme",
      state: this.props.knowledgeObj,
    });

    //this.props.history.push("/layout/nearme");
  }
  gotoGetInvolved() {
    let getInvolvedObj = {
      name: "Services",
      id: 6,
      path: "services",
    };

    this.props.setBottomNavComponentObject(getInvolvedObj);
    this.props.partialSetSelectedComponentObject(getInvolvedObj);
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
    this.props.history.push("/layout/peerchat");
  }

  preventDefault = (event) => event.preventDefault();

  getHttpsUrl(iconurl) {
    var spliurtl = iconurl.split("://");
    let myUrl = null;
    if(spliurtl){
      myUrl = spliurtl.length > 1 ? "https://" + spliurtl[1] : "https://" + spliurtl[0];
    }
    return myUrl;
  }


  render() {
    const { state } = { ...this.props.location };
    const { t } = this.props;
    var compcolor  =  getLsData('componentbgcolor')
    let fillStyles = templateID == 2 ? { fill: compcolor } : {};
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
      dots: true,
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

   
    console.log(this.state.videoFlag)

    return (
      <div className="gk-page">
        <div className="gridcontainer bg-knowledge" style={{backgroundImage: `url(${state.contentList[0].backgroundImage})`}}>
          <Grid
            container
            spacing={3}
            className="gridcontainer bg-knowledge-tab"
          >
            <Grid item xs={12} className="gkdivcontent zero knowledge-detail">
              {/* <div className="breadcrumbholder"> */}
              {/* <Breadcrumbs aria-label="breadcrumb">
                  <Link color="inherit" href="/layout/getknowledgeable">
                    INFO
                  </Link>
                  <Link color="inherit">
                    TB Basics
                  </Link>
                </Breadcrumbs> */}
              {/* </div> */}
              <div className="infolinkcontainer content-detail-action d-flex">
                {/* <Link onClick="">
                  <BookmarkBorderIcon />
                </Link>
                <Link onClick={() => this.toggleSocialDialogBox(true)}>
                  <LinkIcon />
                </Link> */}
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
              <div className="scrollablepost"  id="scrollablepost">
                <div className="infodetailedpostcontainer" style={{background:"white"}}>
                {
                    state.contentList[0].logoURL ? (                  
                    <div className="avatarholder">
                    <p className="zero text-center">
                      <img
                        className="oneimpactlogoimg"
                        src={this.getHttpsUrl(state.contentList[0].logoURL)}
                      />
                    </p>
                  </div>) : ('')
                  }
                  <div className="postcontainer">
                    <p className="posttitle">{state.contentList[0].title}</p>
                    <p className="postinfo">{state.contentList[0].shortDesc}</p>
                    <p className="postinfo">
                      {/* {state.contentList[0].description} */}
                      <div dangerouslySetInnerHTML={{ __html: state.contentList[0].description }} />
                    </p>
                    <p className="infoupdatedate">
                      {state.contentList[0].date}
                    </p>
                  </div>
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
                  <div className="text-center championvideobig">
                    <Slider {...settings} className="slider">
                      {state.contentList &&
                        state.contentList.length > 0 &&
                        state.contentList[0].infographics &&
                        state.contentList[0].infographics.video &&
                        state.contentList[0].infographics.video.length > 0 &&
                        state.contentList[0].infographics.video.map(
                          (url, key) => {
                            var controflg = state.contentList[0].infographics.video[key].includes('vimeo')
                            return (
                              <ReactPlayer
                                url={state.contentList[0].infographics.video[key]}
                                width={"100%"}
                                height={200}
                                
                                style={{ marginTop: "0px" }}
                                playing={this.state.videoFlag[key]}
                                onPlay={() => this.onPlay(key)}
                                onPause={() => this.onPause(key)}
                                //onPlay={this.onPlay}
                                //onPause={this.onPause}
                                controls={controflg}
                              />
                              // <KnowledgeDetailVideo currentVideoSlide={this.state.currentVideoSlide == key} number={key} url={state.contentList[0].infographics.video[key]} playVid={this.state.isPlay}></KnowledgeDetailVideo>
                            )
                          }
                        )}
                    </Slider>
                    {state.contentList &&
                      state.contentList.length > 0 &&
                      state.contentList[0].infographics &&
                      state.contentList[0].infographics.image &&
                      state.contentList[0].infographics.image.length > 0 &&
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
                      )}
                  </div>
                </div>

                <div className="knowledge-accordian-row">
                  {state.hasChild && <Knowledge parentKnowledgeObj={state} />}
                </div>
                {/* <div className="posticoncontainer" style={{background:"white"}}>
                  <p className="postinfo">
                    <Trans> {t("Click the icon below to access all TB care and support services")} </Trans>

                  </p>
                  <div className="subnavcontainer" style={{ display: "flex" }}>
                    <p className="mapiconcontainer">
                      <MapIcon onClick={() => this.gotoGetAccess()} />
                      <span><Trans> {t("Get Access")} </Trans></span>
                    </p>
                    <p className="mapiconcontainer">
                      <QuestionAnswerIcon onClick={() => this.gotoGetConnected()} />
                      <span><Trans> {t("Get Connected")} </Trans></span>
                    </p>
                    <p className="mapiconcontainer">
                      <ScheduleIcon onClick={() => this.gotoGetInvolved()} />
                      <span><Trans> {t("Get Involved")} </Trans></span>
                    </p>
                  </div>
                </div> */}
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
        </div>
      </div>
    );
  }
}

const mapStateToProps = (state) => {
  let { storeState } = state;
  return {
    communityuid: storeState.communityId,
    langId: storeState.langId,
  };
};

const transknowledgeDetail = withTranslation()(knowledgeDetail);
const routeknowledgeDetail = withRouter(transknowledgeDetail);
export default connect(mapStateToProps, {
  setBottomNavComponentObject,
  partialSetSelectedComponentObject,
})(routeknowledgeDetail);
