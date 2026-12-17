import React, { useState, useEffect } from "react";
import { withTranslation, Trans } from "react-i18next";
import { connect } from "react-redux";
import { useHistory } from "react-router-dom";
import { makeStyles } from "@material-ui/core/styles";
import ListItem from "@material-ui/core/ListItem";
import Divider from "@material-ui/core/Divider";
import ListItemText from "@material-ui/core/ListItemText";
import ListItemAvatar from "@material-ui/core/ListItemAvatar";
import Avatar from "@material-ui/core/Avatar";
import Typography from "@material-ui/core/Typography";
import Button from "@material-ui/core/Button";
import OffileDb from '../../config/pouchDB';
import Services from "../../api/api";
import { getLsData } from "../../service/lsencryption";
import { logError } from "../../helpers/auth";

const useStyles = makeStyles((theme) => ({
  root: {
    width: "100%",
    maxWidth: "36ch",
    backgroundColor: theme.palette.background.paper,
  },
  inline: {
    display: "inline",
  },
}));

 function KnowledgeList(props) {
   
  const classes = useStyles();
  const { t } = props;
  let history = useHistory();
  const [isLiked, setisLiked] = React.useState(props.islikedval);
  const [open, setOpen] = useState(false)
  var compcolor  = getLsData('componentbgcolor')
  let menuItem  = props.knowledgeObj.contentList[0];

  // function handleClick() {
  //   console.log('KnowledgeList handleClick>>', props)
  //   history.push({
  //     pathname: "/layout/getknowledgeableDetail",
  //     state: props.knowledgeObj,
  //   });
  // }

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
            component: 'KnowledgeList',
            method: 'KnowledgeList-useEffect',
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
    var that = this;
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
                component: 'KnowledgeList',
                method: 'handleClick',
                error: err
              }
              logError(errorObj);
            }
          });
        }
      } catch (err) {
        console.log("err::", err);
        var errorObj = {
          component: 'KnowledgeList',
          method: 'OffileDb-getData',
          error: err
        }
        logError(errorObj);
      }
      
    });

    try{
      if(props.knowledgeObj.hasChild) {
        if(props && props.knowledgeObj && props.knowledgeObj.contentList && props.knowledgeObj.contentList.length == 0) {
          props.setSelectedComponentObject({id: props.knowledgeObj.contentId});
          history.push({
            pathname: "/layout/getknowledgeable/child",
            state: {id: props.knowledgeObj.contentId},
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
        history.push({
          pathname: "/layout/getknowledgeableDetail",
          state: props.knowledgeObj,
          islikedval: {
            finalvalue: isLiked
          }
        });
      }
    }catch(err){
      console.log("err::", err)
      var errorObj = {
        component: 'KnowledgeList',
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

  return (
    <>
      <ListItem alignItems="flex-start">
        <ListItemAvatar>
          <Avatar alt={menuItem.title} src={getHttpsUrl(menuItem.logoURL)} />
        </ListItemAvatar>
        <ListItemText
          primary={menuItem.title}
          style={{ color: compcolor }}
          className="infotitle"
          secondary={
            <React.Fragment>
              <Typography
                component="span"
                variant="body2"
                className="infodesc"
                color="textPrimary"
              >
                {menuItem.shortDesc}
              </Typography>
              <Typography
                component="span"
                variant="body2"
                className="infoupdatedate"
                color="textPrimary"
              >
                {menuItem.date}
              </Typography>
              <Typography
                component="span"
                variant="body2"
                className={classes.inline}
                color="textPrimary"
              >
                <Button
                style={{ background: compcolor }}
                  variant="contained"
                  color="primary"
                  disableElevation
                  className="infoviewmorebtn"
                  onClick={handleClick}
                >
                 <Trans> {t("View More")} </Trans>
                </Button>
              </Typography>
            </React.Fragment>
          }
        />
      </ListItem>
      <Divider variant="inset" component="li" />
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



const transKnowYourRightsDetail = withTranslation()(KnowledgeList);
export default connect(mapStateToProps, {})(transKnowYourRightsDetail);