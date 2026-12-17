import React, { Component } from "react";
import { withRouter } from "react-router-dom";
import { withTranslation } from "react-i18next";
import Services from "../../api/api";
import { connect } from "react-redux";
import Grid from '@material-ui/core/Grid';
import OffileDb from '../../config/pouchDB';
import BottomSheet from "./BottomSheet";
import CommentIcon from '@material-ui/icons/Comment';
import IconButton from '@material-ui/core/IconButton';
import FavoriteIcon from '@material-ui/icons/Favorite';
import LibraryBooksIcon from '@material-ui/icons/LibraryBooks';
import NavigateNextIcon from '@material-ui/icons/NavigateNext';
import { setSelectedComponentObject } from "../../redux/actions/appActions";
import WifiOffIcon from '@material-ui/icons/WifiOff';
import { getLsData, setLsData } from "../../service/lsencryption";
import { logError } from "../../helpers/auth";
class Knowledge extends Component {
  constructor(props) {
    super(props);
    this.state = {
      knowledge: [],
      expanded: false,
      subExpanded: false,
      knowledgeAccordian: [],
      selectedAccordianObj: {},
      selectedIndex: null,
      newKnowArr: [],
      firstMount: true,
      isPlay: false,
      currentVideoSlide: 0,
      videoFlag: [],
      islikedflag: false,
      notificationAcc: false,
      notificationAccData: [],
      notifiParentData: [],
      bottomSheet: false,
      knowledgeObj: [],
      Childkey: 0,
    };
    this.syncOnlineData = this.syncOnlineData.bind(this);
  }

  componentDidMount() {
    OffileDb.setDatabase()
    var notiAcc = JSON.parse(sessionStorage.getItem("notiAccording"))
    console.log(this.props.parentKnowledgeObj, notiAcc)
    this.setState({
      // communityId: this.props.communityuid,
      // languageId: this.props.langId,
    }, () => {
      this.loadApidata(this.props.parentKnowledgeObj);
      this.getKnowledgeableDetail(this.props.parentKnowledgeObj.contentId);
    });

    if (notiAcc && this.props.parentKnowledgeObj.hasChild) {
      //this.getContentHierearchy(this.props.parentKnowledgeObj)
    }
  }

  componentDidUpdate(prevProps) {

    var parentKnowledgeObj = this.props.parentKnowledgeObj
    console.log(prevProps, parentKnowledgeObj)
    if (prevProps.parentKnowledgeObj.contentId != parentKnowledgeObj.contentId) {
      this.getKnowledgeableDetail(parentKnowledgeObj.contentId);
    }
  }

  getKnowledgeableDetail(parentObj) {
    console.log('chidl', parentObj)
    this.loadOfflineData(parentObj)
  }

  loadApidata(contentobj){
    var contentid = this.props.parentKnowledgeObj.contentId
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
          OffileDb.setData('getcontentlikedatabyuserid-' +contentid, res.data.data.contentLikeData)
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
          component: 'KnowledgeChildCard',
          method: 'loadApidata',
          error: err
        }
        logError(errorObj);
      }
    });
  }

  // getContentHierearchy(parentObj) {
  //   var notiAcc = JSON.parse(sessionStorage.getItem("notiAccording"))
  //   if (navigator.onLine) {
  //     let params = {
  //       communityId: this.props.communityuid,
  //       contentId: parentObj.contentId,
  //       languageId: this.props.langId,
  //     };
  //     Services.getContentHierearchy(params).then((res) => {
  //       try {
  //         if (res.data.status == 200) {
  //           this.setState({
  //             notificationAcc: true,
  //             notificationAccData: res.data.data.childContents
  //           })
  //           this.getNotiApiData({ contentId: notiAcc[notiAcc.length - 2] })
  //         }
  //       } catch (err) {
  //         console.log("err::", err)
  //       }
  //     });
  //   }
  // }


  // getNotiApiData(parentObj) {
  //   if (navigator.onLine) {
  //     let params = {
  //       communityId: this.props.communityuid,
  //       contentId: parentObj.contentId,
  //       languageId: this.props.langId,
  //       roleId: getLsData("obj").roleId,
  //       userId: getLsData("obj").userId,
  //     };
  //     Services.getRoleWiseContent(params).then((res) => {
  //       try {
  //         if (res.data.status == 200) {
  //           this.setState({
  //             notifiParentData: res.data.data.childs,
  //           })
  //           this.scrollToBottom()
  //         }
  //       } catch (err) {
  //         console.log("err::", err)
  //       }
  //     });
  //   }
  // }

  // scrollToBottom(id) {
  //   var notiAcc = JSON.parse(sessionStorage.getItem("notiAccording"))
  //   setTimeout(function () {
  //     try {
  //       var element = document.getElementById('scrollablepost');
  //       var elementTo = document.getElementById("accordian-" + notiAcc[notiAcc.length - 1]);
  //       element.scrollTop = elementTo.offsetTop - 100;
  //     } catch (err) {
  //       console.log("err::", err);
  //     }
  //   }, 100);
  // }

  getApiData(contentId) {
    console.log(contentId)
    if (navigator.onLine) {
      let params = {
        communityId: this.props.communityuid,
        contentId: contentId,
        languageId: this.props.langId,
        roleId: getLsData("obj").roleId,
        userId: getLsData("obj").userId,
      };
      var dbId = 'KnowledgeableDetail-' + contentId;
      console.log("getKnowledgeableDetail getRoleWiseContent>>", params);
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
            component: 'KnowledgeChildCard',
            method: 'getApiData',
            error: err
          }
          logError(errorObj);
        }
      });
      Services.getRoleWiseContent(params,'slowinternet').then((res) => {
        try {
          console.log("getKnowledgeableDetail getRoleWiseContent>>", res);
          if (res.data.status == 200) {
            this.setState(
              {
                knowledge: res.data.data.childs,
                newKnowArr: res.data.data.childs,
                firstMount: false,
                Childkey: this.state.Childkey++
              },
              () => {
                this.openNotificationData()
                // this.setKnowledgableChildDetail(res.data.data);
              }
            );
            OffileDb.setData(dbId, res.data.data)
          }
        } catch (err) {
          console.log("err::", err)
          var errorObj = {
            component: 'KnowledgeChildCard',
            method: 'getApiData',
            error: err
          }
          logError(errorObj);
        }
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
    OffileDb.getData('getcontentlikedatabyuserid-' + contentobj.contentId).then(function (result) {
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
                    isLiked: that.state.islikedflag
                  })
                 }
              })
            }) 
            console.log('islikedflag::',that.state.islikedflag)        
          
        } catch (err) {
          console.log("err::", err)
          var errorObj = {
            component: 'KnowledgeChildCard',
            method: 'loadOfflineData',
            error: err
          }
          logError(errorObj);
        }
      }
    });
  }

  loadOfflineData(contentId) {
    console.log(contentId)
    var that = this;
    var contentid = this.props.parentKnowledgeObj.contentId
    var dbId = 'KnowledgeableDetail-' + contentId;
    OffileDb.getData(dbId).then(function (result) {
      console.log(result)
      if (!result.status && result.status != 404) {
        that.setState(
          {
            knowledge: result.data.childs,
            newKnowArr: result.data.childs,
            firstMount: false,
            Childkey: that.state.Childkey++
          },
          () => {
            // this.setKnowledgableChildDetail(res.data.data);
            that.openNotificationData()
          }
        );
      } else {
        that.getApiData(contentId)
      }
    });
    OffileDb.getData('getcontentlikedatabyuserid-' + contentid).then(function (result) {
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
                if(x == contentid){
                  console.log(x,contentid,final[0][x])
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
            component: 'KnowledgeChildCard',
            method: 'loadOfflineData',
            error: err
          }
          logError(errorObj);
        }
      }
    });
  }

  openNotificationData() {
    var notiAcc = JSON.parse(sessionStorage.getItem("notiAccording"))
    console.log(notiAcc, this.state.newKnowArr)
    sessionStorage.removeItem("notiAccording")
    if (notiAcc && typeof notiAcc === 'object' && !Array.isArray(notiAcc)) {
      //var notiobj = this.state.newKnowArr.filter(obj=> obj.contentId == notiAcc[notiAcc.length - 1])
      //console.log(notiobj, this.state.newKnowArr)

      //if(notiobj.length > 0) {
      this.setState({
        bottomSheet: true,
        knowledgeObj: notiAcc,
      })
      //}
    }
  }



  handleOnClickAccordian(contentobj, index) {
    //console.log(contentobj, this.props.history.location)

    sessionStorage.removeItem("notiAccording")

    if (contentobj.hasChild) {
      if (this.props.compObj && this.props.compObj.new != undefined) {
        this.props.compObj.new.name = contentobj.contentName
        this.props.setSelectedComponentObject(this.props.compObj.new);
      }
      var cmshistroy = getLsData('cmshistroy');
      cmshistroy != null ? cmshistroy.push(this.props.history.location) : cmshistroy = [this.props.history.location]
      setLsData("cmshistroy", cmshistroy)
      this.props.history.push({
        pathname: `/layout/Knowledgechild/${contentobj.contentId}`,
        state: contentobj,
      });

      //this.getKnowledgeableDetail(contentobj);
    } else {
      var that = this;
      var contentid = this.props.parentKnowledgeObj.contentId
      OffileDb.getData('getcontentlikedatabyuserid-' + contentid).then(function (result) {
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
                    console.log(x,contentid,contentobj.contentId,final[0][x])
                    that.setState({
                      islikedflag: final[0][x],        
                    })
                    that.setState({
                      isLiked: that.state.islikedflag,
                      bottomSheet: true,
                      knowledgeObj: contentobj,
                    })
                   }
                })
              }) 
              console.log('islikedflag::',that.state.islikedflag)        
            
          } catch (err) {
            console.log("err::", err)
            var errorObj = {
              component: 'KnowledgeChildCard',
              method: 'handleOnClickAccordian',
              error: err
            }
            logError(errorObj);
          }
        }
      });
      // this.setState({
      //   bottomSheet: true,
      //   knowledgeObj: contentobj,
      // })
    }

    // try {
    //   gaLogEvent("Information " + contentobj.contentName, '', '');
    // } catch (err) {
    //   console.log("err::", err);
    // }
    // this.setState({
    //     notificationAcc: false,
    //     selectedAccordianObj: { contentobj: contentobj, selectedIndex: index },
    //   },() => {
    //     if (contentobj.hasChild) {
    //       this.getKnowledgeableDetail(contentobj);
    //     }
    //   }
    // );
  }




  getHttpsUrl(iconurl) {
    var spliurtl = iconurl.split("://")
    let myUrl = null;
    if(spliurtl){
      myUrl = spliurtl.length > 1 ? "https://" + spliurtl[1] : "https://" + spliurtl[0];
    }
    return myUrl;
  }

  openPdf(url) {
    console.log(url)
    window.open(url, '_system', 'location=no');
  }

  onDismiss() {
    var contentid = this.props.parentKnowledgeObj.contentId;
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
          component: 'KnowledgeChildCard',
          method: 'onDismiss',
          error: err
        }
        logError(errorObj);
        
      }
    });
  }

  loadParentData(result, id) {
    var dbId = 'KnowledgeableDetail-' + id;
    OffileDb.setData(dbId, result)
    this.setState({
      knowledge: result.childs,
      newKnowArr: result.childs,
      firstMount: false,
      Childkey: this.state.Childkey++
    });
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
          OffileDb.setData('getcontentlikedatabyuserid-' + id, res.data.data.contentLikeData)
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
          component: 'KnowledgeChildCard',
          method: 'loadParentData',
          error: err
        }
        logError(errorObj);
      }
    });
  }

  syncOnlineData(){
    this.componentDidMount();
  }

  renderKnowledgeAccordian() {
    let self = this;
    const { t } = this.props;
    let knowledgeArr = [...this.state.newKnowArr];
    let knowledgeAccordian = [];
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

    if(navigator.onLine == false && knowledgeArr && knowledgeArr.length==0){
      return <div className="no-internet" onClick={this.syncOnlineData}>
      <div className="offline-icon"><WifiOffIcon /></div>
      <div className="offline-desc">{t("You are in offline mode")}</div>
    </div>
    }else{

    knowledgeArr.map((knowledgeObj, index) => {
      let likeCount = knowledgeObj.totalLikes ? knowledgeObj.totalLikes : 0;
      let commentsCount = knowledgeObj.totalComments ? knowledgeObj.totalComments : 0;
      var htmlDoc = "";
      var imgicon = "";
      if (knowledgeObj && knowledgeObj.contentList && knowledgeObj.contentList.length !== 0) {
        if (knowledgeObj.contentList[0].logoURL) {
          var imgicon = knowledgeObj.contentList[0].logoURL;
        }
        if (knowledgeObj.contentList[0].description) {
          htmlDoc = knowledgeObj.contentList[0].description;
        } else if (knowledgeObj.contentList[0].shortDesc) {
          htmlDoc = knowledgeObj.contentList[0].shortDesc;
        }
      }
      let bgStyles = imgicon != "" ? { background: `linear-gradient(0deg, rgba(0, 0, 0, 0.5), rgba(0,0, 0, 0.5)),url(${imgicon})` } : {};
      knowledgeAccordian.push(
        <Grid item xs={12} className="" onClick={() => this.handleOnClickAccordian(knowledgeObj, index)}>
          <div className={imgicon == "" ? "inner-informationcardholder no-img" : "inner-informationcardholder"} style={bgStyles}>
            <Grid container spacing={0} className="gridcontainer content_holder">
              {
                imgicon != "" ? (
                  <p className="zero posttitle">{knowledgeObj.contentName}</p>
                ) : (
                  <>
                    <Grid item xs={3} className="text-center vert-center libicon hide"><LibraryBooksIcon></LibraryBooksIcon></Grid>
                    <Grid item xs={10} className="vert-center">
                      <p className="zero posttitle ">{knowledgeObj.contentName}</p>
                    </Grid>
                    <Grid item xs={2} className="vert-center">
                      <p className="zero posttitle rightarrowicon"><NavigateNextIcon /></p>
                    </Grid>

                  </>
                )
              }
            </Grid>
            {
              !knowledgeObj.hasChild && <Grid container spacing={0} className="gridcontainer">
                <Grid item xs={10} className="hide">
                </Grid>
                <Grid item xs={12} className="card_icons_holder">
                  <IconButton aria-label="add to favorites">
                    <FavoriteIcon />
                    <span className="likecountholder">{likeCount}</span>
                  </IconButton>
                  <IconButton aria-label="read more">
                    <CommentIcon />
                    <span className="likecountholder">{commentsCount}</span>
                  </IconButton>
                </Grid>
              </Grid>
            }
          </div>
        </Grid>
      );
    });

    return knowledgeAccordian;
  }
  }



  render() {
    return (
      <div className="gklistdetails-root" key={this.state.Childkey}>
        {this.renderKnowledgeAccordian()}
        {
          this.state.bottomSheet && <BottomSheet loadParentData={(res, id) => this.loadParentData(res, id)} parentObj={this.props.parentKnowledgeObj} onDismiss={() => this.onDismiss()} islikedval = {this.state.islikedflag} open={this.state.bottomSheet} knowledgeObj={this.state.knowledgeObj}></BottomSheet>
        }
      </div>
    );
  }
}

const mapStateToProps = (state) => {
  let { storeState } = state;
  return {
    templateID: getLsData('templateID') != null ? getLsData('templateID') : storeState.templateID,
    communityuid: storeState.communityId,
    langId: storeState.langId,
    componentbgcolor: storeState.componentbgcolor,
    compObj: storeState.componentObj
  };
};

let newKnowledge = withTranslation()(Knowledge);
const routeknowledgeDetail = withRouter(newKnowledge);
export default connect(mapStateToProps, { setSelectedComponentObject })(routeknowledgeDetail);
