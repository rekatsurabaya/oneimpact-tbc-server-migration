import React, { useState, useEffect } from "react";
import { connect } from "react-redux";
import { withTranslation } from "react-i18next";
import { Link, useHistory } from "react-router-dom";
import { makeStyles } from "@material-ui/core/styles";
import IconButton from '@material-ui/core/IconButton';
import { red } from '@material-ui/core/colors';
import FavoriteIcon from '@material-ui/icons/Favorite';
import { logError } from "../../helpers/auth";
import CommentIcon from '@material-ui/icons/Comment';
import Grid from '@material-ui/core/Grid';
import Services from "../../api/api";
import { setSelectedComponentObject } from "../../redux/actions/appActions";
import { getLsData } from "../../service/lsencryption";
import OffileDb from '../../config/pouchDB';
import { db } from "../../service/firebase";

const useStyles = makeStyles((theme) => ({
  root: {
    maxWidth: 345,
  },
  media: {
    height: 0,
    paddingTop: '56.25%', // 16:9
  },
  expand: {
    transform: 'rotate(0deg)',
    marginLeft: 'auto',
    transition: theme.transitions.create('transform', {
      duration: theme.transitions.duration.shortest,
    }),
  },
  expandOpen: {
    transform: 'rotate(180deg)',
  },
  avatar: {
    backgroundColor: red[500],
  },
}));

function KnowYourRightsCard(props) {
  const classes = useStyles();
  let history = useHistory();
  let menuItem = props.KnowYourRightsObj.contentList[0];
  let hasChild = props.KnowYourRightsObj.hasChild;
  let contentId = props.KnowYourRightsObj.contentId;
  const [isLiked, setisLiked] = React.useState(props.islikedval);
  const [open, setOpen] = useState(false)
  let likeCount = props.KnowYourRightsObj.totalLikes ? props.KnowYourRightsObj.totalLikes : 0;
  let commentsCount = props.KnowYourRightsObj.totalComments ? props.KnowYourRightsObj.totalComments : 0;
  const { t } = props;

  useEffect(() => {
    OffileDb.getData('getcontentlikedatabyuserid-' + props.parentObj.contentId).then(function (result) {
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
                if(o == props.langId){
                 final.push(obj[o])
                }
              } )
            })
            console.log("finalarr>>",final)
            final.map((object) => {
              let objjj = Object.keys(object);
              objjj.map((x) =>{
                if(x == props.KnowYourRightsObj.contentId){
                  console.log(x,props.KnowYourRightsObj.contentId,final[0][x])
                  setisLiked(final[0][x])
                 }
              })
            }) 
          
        } catch (err) {
          console.log("err::", err)
          var errorObj = {
            component: 'KnowYourRightsCard',
            method: 'KnowYourRightsCard-useEffect',
            error: err
          }
          logError(errorObj);
        }
      }
    });
    setOpen(true)
  }, [props.open])

  function handleClick() {
    console.log("props",props)

    // let usageData = {
    //   'userId': getLsData("obj").userId,
    //   'module': 'Knowyourrights',
    //   'submodule':props.KnowYourRightsObj.contentName,
    //   'communityId': props.communityuid
    // }
    // if(navigator.onLine){
    //   Services.saveUsageData(usageData).then((data) => {
    //     try {
    //       console.log("UsageData", data);
    //     } catch (err) {
    //       console.log("err::", err)
    //     }
    //   });
    // }

    // decrease belliocn count for get to know your rights notification
    let userId = getLsData("obj").userId;
    let alertroom = `${props.communityuid}/mobilealert/${userId}/`;
      setTimeout(function(){
        try{
          db.ref(alertroom).once("value", (snapshot) => {
            snapshot.forEach((snap) => {
              try{
                let tempObj = snap.val();
                console.log("snap::", tempObj);
                if(tempObj.read == 0){
                  if(tempObj && tempObj.chatType == "Information"){
                    if(tempObj.additionalInfo && tempObj.additionalInfo.contentId == props.KnowYourRightsObj.contentId){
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
            component: 'KnowYourRightsCard',
            method: 'handleClick',
            error: err
          }
          logError(errorObj);
        }
      },500)


    if (props.KnowYourRightsObj.hasChild) {
      //if (props.KnowYourRightsObj.contentId == 97) {
        props.setSelectedComponentObject({ id: props.KnowYourRightsObj.contentId, name: props.KnowYourRightsObj.contentName, parentId:props.parentObj.contentId });
        history.push({
          pathname: "/layout/kyrchild",
          state: { id: props.KnowYourRightsObj.contentId, name: props.KnowYourRightsObj.contentName, parentId:props.parentObj.contentId },
        });
      // } else {
      //   props.openBottomshett(props.KnowYourRightsObj)
      //   // history.push({
      //   //   pathname: "/layout/getknowyourrightsdetail",
      //   //   state: props.KnowYourRightsObj,
      //   // });
      // }
    } else {
      props.openBottomshett(props.KnowYourRightsObj)
      // history.push({
      //   pathname: "/layout/getknowyourrightsdetail",
      //   state: props.KnowYourRightsObj,
      // });
      OffileDb.getData('KnowYourRightsDetail-' + props.parentObj.contentId).then(function (result) {

        let usageData = {
            'userId': getLsData("obj").userId,
            'module': result.data.contentName,
            'submodule':props.KnowYourRightsObj.contentName,
            'communityId': props.communityuid
          }
          if(navigator.onLine){
            Services.saveUsageData(usageData).then((data) => {
              try {
                console.log("UsageData", data);
              } catch (err) {
                console.log("err::", err)
                var errorObj = {
                  component: 'KnowYourRightsCard',
                  method: 'handleClick',
                  error: err
                }
                logError(errorObj);
              }
            });
          }
      });
      // OffileDb.getData('getcontentlikedatabyuserid-' + props.parentObj.contentId).then(function (result) {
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
      //             if(o == props.langId){
      //              final.push(obj[o])
      //             }
      //           } )
      //         })
      //         console.log("finalarr>>",final)
      //         final.map((object) => {
      //           let objjj = Object.keys(object);
      //           objjj.map((x) =>{
      //             if(x == props.KnowYourRightsObj.contentId){
      //               console.log(x,props.KnowYourRightsObj.contentId,final[0][x])
      //               // this.setState({
      //               //   islikedflag: final[0][x],
      //               //   isLiked: this.state.islikedflag,
      //               // })
      //               setisLiked(final[0][x])
      //              }
      //           })
      //         }) 
      //         // console.log('islikedflag::',this.state.islikedflag)        
            
      //     } catch (err) {
      //       console.log("err::", err)
      //     }
      //   }
      // });
    }

  }

  function getHttpsUrl(iconurl) {
    var spliurtl = iconurl.split("://")
    let myUrl = null;
    if(spliurtl){
      myUrl = spliurtl.length > 1 ? "https://" + spliurtl[1] : "https://" + spliurtl[0];
    }
    return myUrl;
  }


  var imgicon = menuItem && menuItem.logoURL ? getHttpsUrl(menuItem.logoURL) : '';
  let bgStyles = imgicon != "" ? { background: `linear-gradient(0deg, rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5)),url(${imgicon})` } : {};
  if (menuItem != undefined) {
    return <>
      <Grid item xs={12} className="" onClick={handleClick}>
        <div className={imgicon == "" ? "informationcardholder no-img" : "informationcardholder"} style={bgStyles}>
          <p className="text-left getknwtitle">{props.KnowYourRightsObj && props.KnowYourRightsObj.contentName}</p>
          <p className="zero"></p>
          {/* <p className="getknwsubtitle text-left">{props.KnowYourRightsObj.shortDesc}</p> */}
          <Grid container spacing={0} className="gridcontainer">
            <Grid item xs={10} className="hide">
              <p className="getknowupdatedate">{menuItem.date}</p>
            </Grid>
            {
              <Grid item xs={12} className="card_icons_holder">
                <Link className="anchorLink hide" onClick={handleClick}>
                  <IconButton aria-label="read more">
                    {/* <LaunchIcon /> */}
                  </IconButton>
                </Link>
                <IconButton aria-label="add to favorites">
                  <FavoriteIcon />
                  <span className="likecountholder">{likeCount}</span>
                </IconButton>
                <IconButton aria-label="read more">
                  <CommentIcon />
                  <span className="likecountholder">{commentsCount}</span>
                </IconButton>
              </Grid>
            }

          </Grid>
        </div>
      </Grid>
    </>;
  }

  return (
    <>
      <Grid item xs={12} className="" onClick={handleClick}>
        {/* <div className={imgicon == "" ? "informationcardholder no-img" : "informationcardholder"}   style={bgStyles}>
          <p className="text-left getknwtitle">{menuItem && menuItem.title}</p>
          <p className="zero"><img className="img-fluid" src={menuItem.logoURL ? getHttpsUrl(menuItem.logoURL) : ""} /></p>
          <p className="getknwsubtitle text-left">{menuItem.shortDesc}</p>
          <Grid container spacing={0} className="gridcontainer">
            <Grid item xs={10} className="hide">
              <p className="getknowupdatedate">{menuItem.date}</p>
            </Grid>
            <Grid item xs={12} className="card_icons_holder">
              <Link className="anchorLink hide" onClick={handleClick}>
                <IconButton aria-label="read more">
                  <LaunchIcon />
                </IconButton>
              </Link>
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
        </div> */}
      </Grid>

    </>
  );
}

const mapStateToProps = (state) => {
  let { storeState } = state;
  return {
    communityuid: storeState.communityId,
    langId: storeState.langId,
    componentbgcolor: storeState.componentbgcolor
  };
};


export default connect(mapStateToProps, { setSelectedComponentObject })(withTranslation()(KnowYourRightsCard));