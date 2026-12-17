import React, { Component } from "react";
import { withRouter } from "react-router-dom";
import { connect } from "react-redux";
import Grid from "@material-ui/core/Grid";
import BookmarkBorderIcon from "@material-ui/icons/BookmarkBorder";
import LinkIcon from "@material-ui/icons/Link";
import ChatBubbleOutlineIcon from "@material-ui/icons/ChatBubbleOutline";
import ThumbUpAltIcon from "@material-ui/icons/ThumbUpAlt";
import Link from "@material-ui/core/Link";
import ReactPlayer from 'react-player';
import Services from "../../api/api";
import DialogBoxTextArea from "../DialogBox/DialogBoxTextArea";
import DialogBoxShareOnSocialMedia from "../DialogBox/DialogBoxShareOnSocialMedia";
import CommentList from '../Comment/CommentList'; 
import { getLsData } from "../../service/lsencryption.js";
import { logError } from "../../helpers/auth.js";
class ChampionDetail extends Component {
  constructor(props) {
    super(props);

    this.state = {
      isLoading: false,
      championDetailObj: {},
      url: '',
      isLiked: false,
      totalLikes: null,
      totalComments: null,
      dialogBoxIsOpen: false,
      socialDialogBoxIsOpen: false,
      commentList: [],
    };
  }

  componentDidMount() {
    console.log("championdetail mount>>>", this.props);
    if(!this.props.location.state) {
      this.props.history.goBack();
    } else {
      this.setState({
        championDetailObj: this.props.location.state.championObj,
        url: this.props.location.state.url
      })
    }

    const { location } = { ...this.props };
    const { state } = { ...location };

    this.setState({
      totalLikes: state.championObj.totalLikes,
      isLiked: state.championObj.isLiked,
      totalComments: state.championObj.totalComments,
    });
    this.getContentWiseComments(state.championObj);
  }

  getContentWiseComments(contentobj) {
    let params = {
      communityId: this.props.communityuid,
      contentId: contentobj.contentId,
      // languageId: this.state.langId,
    }

    console.log("getContentWiseComments params>>", params);
    Services.getContentWiseComments(params).then((res) => {
      try{
        console.log("getContentWiseComments res>>", res);
        if (res.data.status == 200) {
          this.setState({
            commentList: res.data.data
          });
        }
      }catch(err){
        console.log("err::", err)
        var errorObj = {
          component: 'ChampionDetail',
          method: 'getContentWiseComments',
          error: err
        }
        logError(errorObj);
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
    console.log("onLike>>", contentobj);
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
    console.log("onLike params>>", params);
    Services.likeContent(params).then((res) => {
      try{
        console.log("onlike res>>", res);
        if (res.data.status == 200) {
          this.setState({
            totalLikes: res.data.data.totalLikes,
            isLiked: true,
          });
        }
      }catch(err){
        console.log("err::", err)
        var errorObj = {
          component: 'ChampionDetail',
          method: 'likeContent',
          error: err
        }
        logError(errorObj);
      }
    });
  }

  unlikeContent(contentobj) {
    console.log("unlikeContent>>", contentobj);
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
    console.log("unlikeContent params>>", params);
    Services.unlikeContent(params).then((res) => {
      try{
        console.log("unlikeContent res>>", res);
        if (res.data.status == 200) {
          this.setState({
            totalLikes: res.data.data.totalLikes,
            isLiked: false,
          });
        }
      }catch(err){
        console.log("err::", err)
        var errorObj = {
          component: 'ChampionDetail',
          method: 'unlikeContent',
          error: err
        }
        logError(errorObj);
      }
    });
  }

  addCommentToContent(contentobj, comment) {
    console.log("addCommentToContent>>", contentobj);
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
    console.log("addCommentToContent params>>", params);
    Services.addCommentToContent(params).then((res) => {
      try{
        console.log("addCommentToContent res>>", res);
        if (res.data.status == 200) {
          this.setState({
            dialogBoxIsOpen: false,
            totalComments: res.data.data.totalComments
          }, () => {
            this.getContentWiseComments(contentobj)
          });
        }
      }catch(err){
        console.log("err::", err)
        var errorObj = {
          component: 'ChampionDetail',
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

  render() {
    const { location } = { ...this.props };
    const { state } = { ...location };

    if(!location.state) {
      this.props.history.push('/layout/getknowledgeable');
    }

    if(Object.keys(this.state.championDetailObj) && Object.keys(this.state.championDetailObj).length == 0) {
      return null;
    }
    console.log('render champdetail>>', this.state.championDetailObj)
    return (
      <Grid item xs={12} className="gkdivcontent zero champion-detail">
        {/* <div className="breadcrumbholder"> */}
          {/* <Breadcrumbs aria-label="breadcrumb">
            <Link color="inherit" href="/">
              CHAMPIONS
            </Link>
            <Link
              color="textPrimary"
              href="/components/breadcrumbs/"
              aria-current="page"
            >
              Champion 1
            </Link>
          </Breadcrumbs> */}
        {/* </div> */}
        <div>
          <div className=" text-center championvideobig">
            <ReactPlayer
              url={this.state.url}
              width={'100%'}
              height={200}
              light={true}
              style={{marginTop: '0px'}}
            />
          </div>
        </div>
        <div className="infodetailedpostcontainer">
        <p className="posttitle">{this.state.championDetailObj.contentList[0].title}</p>
        </div>
        <div className="infolinkcontainer content-detail-action d-flex">
          <Link onClick="">
            <BookmarkBorderIcon />
          </Link>
          <Link onClick={() => this.toggleSocialDialogBox(true)}>
            <LinkIcon />
          </Link>
          <Link onClick={() => this.addComment(this.state.championDetailObj)}>
            <ChatBubbleOutlineIcon />
            <span className="likecountholder">
              {this.state.totalComments}
            </span>
          </Link>
          <Link
            className={this.state.isLiked ? "active" : ""}
            onClick={() => this.onLikeUnlike(this.state.championDetailObj)}
          >
            <ThumbUpAltIcon />
            <span className="likecountholder">
              {this.state.totalLikes}
            </span>
          </Link>
        </div>
        <div className="scrollablepost tbchamppost">
          <div className="infodetailedpostcontainer">
            <p className="postinfo">
              {this.state.championDetailObj.contentList[0].shortDesc}
            </p>
          </div>
          {this.state && this.state.commentList && this.state.commentList.length > 0 &&
            <div className="posticoncontainer">
              <p className="postinfo">Comments</p>
              <CommentList commentList={this.state.commentList}/>
            </div>
          }
        </div>
        <DialogBoxTextArea
          open={this.state.dialogBoxIsOpen}
          closeDialog={() => this.toggleDialogBox(false)}
          onSubmit={(content) => this.addCommentToContent(this.state.championDetailObj, content)}
        />
        <DialogBoxShareOnSocialMedia
          open={this.state.socialDialogBoxIsOpen}
          contentObj={this.state.championDetailObj}
          closeDialog={() => this.toggleSocialDialogBox(false)}
        />
      </Grid>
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

const routeChampionDetail = withRouter(ChampionDetail);
export default connect(mapStateToProps, {})(routeChampionDetail);