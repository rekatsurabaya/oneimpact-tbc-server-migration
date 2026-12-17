import React, { useState, useEffect } from "react";
import { BottomSheet } from "react-spring-bottom-sheet";
import { withTranslation } from "react-i18next";
import "react-spring-bottom-sheet/dist/style.css";
import Grid from '@material-ui/core/Grid';
import Button from '@material-ui/core/Button';
import { connect } from "react-redux";
import Iframe from 'react-iframe'
import ReactPlayer from "react-player";
import Slider from "react-slick";
import ThumbUpAltIcon from "@material-ui/icons/ThumbUpAlt";
import { removeSpacetoLowerCase } from '../../api/helper'
import Services from "../../api/api";
import { auth } from "../../service/firebase";
import ChatBubbleOutlineIcon from "@material-ui/icons/ChatBubbleOutline";
import CommentList from "../Comment/CommentList";
import OffileDb from '../../config/pouchDB';
import TextField from "@material-ui/core/TextField";
import SendIcon from '@material-ui/icons/Send';
import { getLsData } from "../../service/lsencryption";
import { logError } from "../../helpers/auth";

function BottomSheets(props) {
  const { t } = props;
  const [knowledgeObj, setKnowledgeObj] = React.useState(props.knowledgeObj);
  const [videoFlag, setvideoFlag] = useState([]);
  const [isExpanded, setExpanded] = React.useState(false);
  const [isLiked, setisLiked] = React.useState(props.islikedval);
  const [totalLikes, settotalLikes] = React.useState(props.knowledgeObj.totalLikes);
  const [commentList, setcommentList] = useState([]);
  const [totalComments, settotalComments] = useState(props.knowledgeObj.totalComments);
  const [open, setOpen] = useState(false)
  let [content, setContent] = useState('');
  const sheetRef = React.useRef();
  var htmlDoc = "";
  if (knowledgeObj && knowledgeObj.contentList && knowledgeObj.contentList.length !== 0) {
    if (knowledgeObj.contentList[0].description) {
      htmlDoc = knowledgeObj.contentList[0].description;
    } else if (knowledgeObj.contentList[0].shortDesc) {
      htmlDoc = knowledgeObj.contentList[0].shortDesc;
    }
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
    arrows: true,
    beforeChange: nextClick,
    afterChange: afterChange,
  };


  React.useEffect(() => {
    console.log("props",props)
    // let usageData = {
    //     'userId': getLsData("obj").userId,
    //     'module':window.location.hash != "#/layout/knowyourrights" ? props.selectedComponentObj.prev.name : 'Knowyourrights',
    //     'submodule':props.selectedComponentObj.new.name,
    //     'communityId': props.communityuid
    //   }
    //   if(navigator.onLine){
    //     Services.saveUsageData(usageData).then((data) => {
    //       try {
    //         console.log("UsageData", data);
    //       } catch (err) {
    //         console.log("err::", err)
    //       }
    //     });
    //   }
    requestAnimationFrame(() =>
      sheetRef.current.snapTo(({ height }) => height)
    );
  }, [isExpanded]);


  // Ensure it animates in when loaded
  useEffect(() => {
    setOpen(props.open)
    getContentWiseComments(props.knowledgeObj)
  }, [props.open])

  function getContentWiseComments(contentobj) {
    loadOfflineData(contentobj)
    if (navigator.onLine) {
      let params = {
        communityId: props.communityuid,
        contentId: contentobj.contentId,
        // languageId: props.langId,
      };
      var dbid = 'KnowledgeComment-' + contentobj.contentId
      Services.getContentWiseComments(params).then((res) => {
        try {
          if (res.data.status == 200) {
            setcommentList(res.data.data)

            OffileDb.setData(dbid, res.data.data)
          }
        } catch (err) {
          console.log("err::", err)
          var errorObj = {
            component: 'BottomSheet',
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

  function loadOfflineData(contentobj) {
    var dbid = 'KnowledgeComment-' + contentobj.contentId
    OffileDb.getData(dbid).then(function (result) {
      if (!result.status && result.status != 404) {
        setcommentList(result.data)
      }
    });
  }

  function onDismiss() {
    setOpen(false)
    props.onDismiss()
  }

  function nextClick(e) {
    var arr = videoFlag
    arr[e] = false;
    setvideoFlag(arr)
  }

  function afterChange(current) {
    // console.log(current)
    //console.log(this.state.videoFlag)
    // this.setState({
    //   currentVideoSlide: current,
    //   isPlay:false
    // })
  }

  function onPlay(key) {
    var arr = videoFlag
    arr[key] = true;
    // this.setState({
    //   videoFlag: arr
    // })
    //this.setState({isPlay: true})
  }


  function onPause(key) {
    // var arr = this.state.videoFlag
    // arr[key] = false;
    // this.setState({
    //   videoFlag: arr
    // })
    //this.setState({isPlay: false})
  }

  function getHttpsUrl(iconurl) {
    var spliurtl = iconurl.split("://")
    let myUrl = null;
    if(spliurtl){
      myUrl = spliurtl.length > 1 ? "https://" + spliurtl[1] : "https://" + spliurtl[0];
    }
    return myUrl;
  }

  function openPdf(url) {
    console.log(url)
    window.open(url, '_system', 'location=no');
  }


  function onLikeUnlike(contentobj) {
    console.log(contentobj)
    if (isLiked) {
      unlikeContent(contentobj);
    } else {
      likeContent(contentobj);
    }
  }

  function likeContent(contentobj) {
    let params = {
      communityId: props.communityuid,
      contentId: contentobj.contentId,
      contentName: contentobj.contentName,
      profileLink: "",
      isLiked: true,
      userId: getLsData("obj").userId,
      userName: "",
      languageId: props.langId,
    };
    console.log(params)
    Services.likeContent(params).then((res) => {
      try {
        if (res.data.status == 200) {
          setisLiked(true)
          // settotalLikes(res.data.data.totalLikes)
          getParentApiData(params.contentId)
        }
      } catch (err) {
        console.log("err::", err)
        var errorObj = {
          component: 'BottomSheet',
          method: 'likeContent',
          error: err
        }
        logError(errorObj);
      }
    });
  }

  function unlikeContent(contentobj) {
    let params = {
      communityId: props.communityuid,
      contentId: contentobj.contentId,
      contentName: contentobj.contentName,
      profileLink: "",
      isLiked: false,
      userId: getLsData("obj").userId,
      userName: "",
      languageId: props.langId,
    };
    console.log(params)
    Services.unlikeContent(params).then((res) => {
      try {
        if (res.data.status == 200) {
          setisLiked(false)
          // settotalLikes(res.data.data.totalLikes)
          getParentApiData(params.contentId)
        }
      } catch (err) {
        console.log("err::", err)
        var errorObj = {
          component: 'BottomSheet',
          method: 'unlikeContent',
          error: err
        }
        logError(errorObj);
      }
    });
  }

  function getParentApiData(childcontentid) {
    if (navigator.onLine && props.parentObj) {
      var contentId = props.parentObj.contentId
      let params = {
        communityId: props.communityuid,
        contentId: contentId,
        languageId: props.langId,
        roleId: getLsData("obj").roleId,
        userId: getLsData("obj").userId,
      };
 
      Services.getRoleWiseContent(params,'slowinternet').then((res) => {
        try {
          if (res.data.status == 200) {
            //OffileDb.setData(dbId, res.data.data)
            var childata = [];
            res.data.data.childs.map((obj) => {
              if(obj.contentId == childcontentid){
                childata.push(obj)
              }
            })
            console.log("childata",childata)
            settotalLikes(childata[0].totalLikes)
            settotalComments(childata[0].totalComments)
            props.loadParentData(res.data.data , contentId)
          }
        } catch (err) {
          console.log("err::", err)
          var errorObj = {
            component: 'BottomSheet',
            method: 'getParentApiData',
            error: err
          }
          logError(errorObj);
        }
      });
    }
  }

  function addComment() {

  }

  function addCommentToContent() {
    if (content != '') {
      let user = auth().currentUser
      let params = {
        comment: content,
        communityId: props.communityuid,
        contentId: knowledgeObj.contentId,
        contentName: knowledgeObj.contentName,
        profileLink: "",
        userId: getLsData("obj").userId,
        userName: user != null ? user.displayName : '',
        languageId: props.langId,
      };
      console.log(params)
      Services.addCommentToContent(params).then((res) => {
        try {
          if (res.data.status == 200) {
            // settotalComments(res.data.data.totalComments)
            getContentWiseComments(knowledgeObj);
            setContent('')
            getParentApiData(params.contentId)
          }
        } catch (err) {
          console.log("err::", err)
          var errorObj = {
            component: 'BottomSheet',
            method: 'addCommentToContent',
            error: err
          }
          logError(errorObj);
        }
      });
    }
  }

  const handleTextAreaChange = (event) => {
    setContent(event.target.value)
  }

  return (
    <div className="App">
      <BottomSheet
        open={open}
        onDismiss={onDismiss}
        ref={sheetRef}
        defaultSnap={({ maxHeight }) => maxHeight / 0.9}
        snapPoints={({ maxHeight }) => [
          maxHeight - maxHeight / 10,
          maxHeight / 4,
          maxHeight * 0.6,
        ]}
      >
        {/* <div className="infolinkcontainer content-detail-action d-flex">
          <Link onClick={() => addComment(state)}>
            <ChatBubbleOutlineIcon />
            <span className="likecountholder">
              {this.state.totalComments}
            </span>
          </Link>
          <Link
            className={this.state.isLiked ? "active" : ""}
            onClick={() => onLikeUnlike(state)}
          >
            <ThumbUpAltIcon />
            <span className="likecountholder">
              {this.state.totalLikes}
            </span>
          </Link>
        </div> */}
        <div className="px-12px gk_detailed_details">
          <p className="text-left getknwtitle mb-0">{knowledgeObj.contentName}</p>
          <Grid container spacing={0} className="gridcontainer mt-12px mb-15px border-bottom-grey">
            
            <Grid item xs={6} className="getknowiconcontainer bottomsheeticon">
              <div className="infolinkcontainer content-detail-action d-flex">
                <Button
                  className={isLiked ? "active" : ""}
                  onClick={() => onLikeUnlike(knowledgeObj)}
                >
                  <ThumbUpAltIcon />
                  <span className="likecountholder">
                    {totalLikes}
                  </span>
                </Button>
                <Button >
                  <ChatBubbleOutlineIcon />
                  <span className="likecountholder">
                    {totalComments}
                  </span>
                </Button>
              </div>
            </Grid>
            <Grid item xs={6} className="">
            </Grid>
          </Grid>
        </div>
        <div className="px-12px gk_details_description mt-12px">
          <div className="gklistdetails-root gk_bottomsheet_desc_text">
            {knowledgeObj.contentList &&
              knowledgeObj.contentList.length > 0 &&
              knowledgeObj.contentList[0].infographics &&
              knowledgeObj.contentList[0].infographics.video &&
              knowledgeObj.contentList[0].infographics.video.length > 0 && (
                <div className="text-center championvideobig championimge">
                  <Slider {...settings} className="slider">
                    {
                      knowledgeObj.contentList[0].infographics.video.map((url, key) => {
                        var controflg = knowledgeObj.contentList[0].infographics.video[key].includes('vimeo')
                        return (
                          <ReactPlayer
                            url={knowledgeObj.contentList[0].infographics.video[key]}
                            width={"100%"}
                            height={200}
                            style={{ marginTop: "0px" }}
                            playing={videoFlag[key]}
                            onPlay={() => onPlay(key)}
                            onPause={() => onPause(key)}
                            controls={controflg}
                          />
                        )
                      }
                      )}
                  </Slider>
                </div>
              )
            }

            {knowledgeObj.contentList &&
              knowledgeObj.contentList.length > 0 &&
              knowledgeObj.contentList[0].infographics &&
              knowledgeObj.contentList[0].infographics.image &&
              knowledgeObj.contentList[0].infographics.image.length > 0 && (
                <div className="text-center championvideobig championimge">
                  <Slider {...settings} className="slider">
                    {
                      knowledgeObj.contentList[0].infographics.image.map(
                        (url, key) => {
                          let iurl = getHttpsUrl(knowledgeObj.contentList[0].infographics.image[key])
                          return (<img src={iurl} className="" />)
                        }
                      )}
                  </Slider>
                </div>
              )
            }
            <div dangerouslySetInnerHTML={{ __html: htmlDoc }} />
            {knowledgeObj.contentList &&
              knowledgeObj.contentList.length > 0 &&
              knowledgeObj.contentList[0].infographics &&
              Object.keys(knowledgeObj.contentList[0].infographics).length >
              0 &&
              knowledgeObj.contentList[0].infographics.pdf &&
              knowledgeObj.contentList[0].infographics.pdf.length > 0 &&
              knowledgeObj.contentList[0].infographics.pdf.map((pdf) => {
                return (
                  window.cordova ?
                    <Button variant="contained" onClick={() => openPdf(pdf)}>{t('Open Pdf')}</Button> :
                    <Iframe url={pdf}
                      width={"100%"}
                      height="450px"
                      id={removeSpacetoLowerCase(knowledgeObj.contentName)}
                      className="myClassname"
                      display="initial"
                      position="relative" />
                );
              })}
          </div>
          <div className="commentText border-top-grey border-bottom-grey">
            <p className="commentHeader"> {t('Please enter your comments below')}</p>
            <Grid container spacing={3}>
  <Grid item xs={10}>
    <TextField
              id="standard-multiline-static"
              label=""
              multiline
              className="textfieldwrap"
              // rows={2}
              maxRows={Infinity}
              value={content}
              onChange={handleTextAreaChange}
            />
  </Grid>
  <Grid item xs={2} className="pl-0 text-center">
    <Button
              variant="contained"
              color="primary"
              disableElevation
              onClick={addCommentToContent}
              className="commentsend_btn"
            >
              <SendIcon/>
            </Button>
  </Grid>
 
</Grid>
           
           
          </div>
          {commentList && commentList.length > 0 && (
            <div className="posticoncontainer commentsholder">
              <p className="postinfo hide">{t('Comments')}</p>
              <CommentList commentList={commentList} />
            </div>
          )}
        </div>
      </BottomSheet>
    </div>
  );
}


const mapStateToProps = (state) => {
  let { storeState } = state;
  return {
    communityuid: storeState.communityId,
    langId: storeState.langId,
    selectedComponentObj: storeState.componentObj,
    selectedBottomComponentObj: storeState.bottomComponentObj,
    componentbgcolor: storeState.componentbgcolor
  };
};



const transBottomSheets = withTranslation()(BottomSheets);
export default connect(mapStateToProps, {})(transBottomSheets);