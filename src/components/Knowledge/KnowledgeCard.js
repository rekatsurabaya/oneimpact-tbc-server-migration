import React, { useState, useEffect } from "react";
import { withTranslation } from "react-i18next";
import { connect } from "react-redux";
import { Link, useHistory } from "react-router-dom";
import { makeStyles } from "@material-ui/core/styles";
import IconButton from '@material-ui/core/IconButton';
import { red } from '@material-ui/core/colors';
import FavoriteIcon from '@material-ui/icons/Favorite';
import CommentIcon from '@material-ui/icons/Comment';
import Grid from '@material-ui/core/Grid';
import { setSelectedComponentObject } from "../../redux/actions/appActions";
import OffileDb from '../../config/pouchDB';
import Services from "../../api/api";
import { getLsData } from "../../service/lsencryption";
import { logError } from "../../helpers/auth";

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

function KnowledgeCard(props) {



  const classes = useStyles();
  const { t } = props;
  let history = useHistory();
  let menuItem = props.knowledgeObj.contentList[0];
  let hasChild = props.knowledgeObj.hasChild;
  const [isLiked, setisLiked] = React.useState(props.islikedval);
  const [open, setOpen] = useState(false)
  let likeCount = props.knowledgeObj.totalLikes ? props.knowledgeObj.totalLikes : 0;
  let commentsCount = props.knowledgeObj.totalComments ? props.knowledgeObj.totalComments : 0;
  console.log(props)
  useEffect(() => {
    OffileDb.getData('getcontentlikedatabyuserid-' + props.parentID).then(function (result) {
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
                if(x == props.knowledgeObj.contentId){
                  console.log(x,props.knowledgeObj.contentId,final[0][x])
                  setisLiked(final[0][x])
                 }
              })
            }) 
          
        } catch (err) {
          console.log("err::", err)
          var errorObj = {
            component: 'KnowledgeCard',
            method: 'KnowledgeCard-useEffect',
            error: err
          }
          logError(errorObj);
        }
      }
    });
    setOpen(true)
  }, [props.open])
  
  function handleClick() {
    props.knowledgeObj['parentID'] = props.parentID ? props.parentID : "";
    props.knowledgeObj['parentKey'] =  "KnowledgeableSectionDetail-";

    
    OffileDb.getData('KnowledgeableSectionDetail-' + props.parentID).then(function (result) {
      console.log(result)
      try {
        // gaLogEvent(result.data.contentName, '', '');
        let usageData = {
          'userId': getLsData("obj").userId,
          'module': result.data.contentName,
          'submodule':props.knowledgeObj.contentName,
          'communityId': props.communityuid
        }
        if(navigator.onLine){
          Services.saveUsageData(usageData).then((data) => {
            try{
              console.log("UsageData",data);
            }catch(err){
              console.log("err::", err)
              var errorObj = {
                component: 'KnowledgeCard',
                method: 'KnowledgeCard-OffileDb-getData',
                error: err
              }
              logError(errorObj);
            }
          });
        }
      } catch (err) {
        console.log("err::", err);
        var errorObj = {
          component: 'KnowledgeCard',
          method: 'KnowledgeCard-OffileDb-getData',
          error: err
        }
        logError(errorObj);
      }
      
    });

    try {
      if (props.knowledgeObj.hasChild) {
        if (props.compObj && props.compObj.new != undefined) {
          props.compObj.new.name = props.knowledgeObj.contentName
          props.setSelectedComponentObject(props.compObj.new);
        }
        if (props && props.knowledgeObj && props.knowledgeObj.contentList && props.knowledgeObj.contentList.length == 0) {
          history.push({
            pathname: "/layout/getknowledgeable/child",
            state: { id: props.knowledgeObj.contentId },
          });
        } else {
          history.push({
            pathname: "/layout/getknowledgeableDetail",
            state: props.knowledgeObj,
            islikedval: {
              finalvalue: isLiked
            }
          });
        }
      } else {
        // history.push({
        //   pathname: "/layout/getknowledgeableDetail",
        //   state: props.knowledgeObj,
        // });
        props.openBottomshett(props.knowledgeObj)
      }
    } catch (err) {
      console.log("err::", err)
      var errorObj = {
        component: 'KnowledgeCard',
        method: 'handleClick',
        error: err
      }
      logError(errorObj);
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

  var imgicon = menuItem?.logoURL ? getHttpsUrl(menuItem.logoURL) : '';
  let bgStyles = imgicon != "" ? { background: `linear-gradient(0deg, rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5)),url(${imgicon})` } : {};
  return (
    <>
      <Grid item xs={12} className="" onClick={handleClick}>
        <div className={imgicon == "" ? "informationcardholder no-img" : "informationcardholder"} style={bgStyles}>

          {/* <p className="zero text-center"><img className="img-fluid" src={menuItem.logoURL ? getHttpsUrl(menuItem.logoURL) : ""} /></p> */}
          <p className="text-left getknwtitle">{menuItem && menuItem.title}</p>
          <p className="getknwsubtitle text-left hide">{menuItem?.shortDesc}</p>
          <Grid container spacing={0} className="gridcontainer">
            <Grid item xs={10} className="hide">
              <p className="getknowupdatedate">{menuItem?.date}</p>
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
    </>
  );
}


const mapStateToProps = (state) => {
  let { storeState } = state;
  return {
    communityuid: storeState.communityId,
    langId: storeState.langId,
    componentbgcolor: storeState.componentbgcolor,
    compObj: storeState.componentObj
  };
};



const transKnowYourRightsDetail = withTranslation()(KnowledgeCard);
export default connect(mapStateToProps, { setSelectedComponentObject })(transKnowYourRightsDetail);