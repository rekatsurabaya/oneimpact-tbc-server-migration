import React from "react";
import { connect } from "react-redux";
import { withTranslation, Trans } from "react-i18next";
import { useHistory } from "react-router-dom";
import { makeStyles } from "@material-ui/core/styles";
import { logError } from "../../helpers/auth";
import ListItem from "@material-ui/core/ListItem";
import Divider from "@material-ui/core/Divider";
import ListItemText from "@material-ui/core/ListItemText";
import ListItemAvatar from "@material-ui/core/ListItemAvatar";
import Avatar from "@material-ui/core/Avatar";
import Typography from "@material-ui/core/Typography";
import Button from "@material-ui/core/Button";
import Services from "../../api/api";
import { setSelectedComponentObject } from "../../redux/actions/appActions";
import { getLsData } from "../../service/lsencryption";

import OffileDb from '../../config/pouchDB';

const useStyles = makeStyles((theme) => ({
  root: {
    width: "100%",
    backgroundColor: theme.palette.background.paper,
  },
  inline: {
    display: "inline",
  },
}));

function KnowYourRightsList(props) {
  const classes = useStyles();
  let history = useHistory();
  var compcolor  =  getLsData('componentbgcolor')
  let menuItem = props.KnowYourRightsObj.contentList[0];
  const { t } = props;

  function handleClick() {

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

    if(props.KnowYourRightsObj.hasChild) {
      //if(props.KnowYourRightsObj.contentId == 97) {
        props.setSelectedComponentObject({id: props.KnowYourRightsObj.contentId});
        history.push({
          pathname: "/layout/kyrchild",
          state: {id: props.KnowYourRightsObj.contentId},
        });  
      // } else {
      //   history.push({
      //     pathname: "/layout/getknowyourrightsdetail",
      //     state: props.KnowYourRightsObj,
      //   });
      // }
    } else {
      history.push({
        pathname: "/layout/getknowyourrightsdetail",
        state: props.KnowYourRightsObj,
      });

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
                  component: 'KnowYourRightsList',
                  method: 'handleClick',
                  error: err
                }
                logError(errorObj);
              }
            });
          }
      });
      OffileDb.getData('getcontentlikedatabyuserid-' + props.parentObj.contentId).then(function (result) {
        var that = this;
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
                    // that.setState({
                    //   islikedflag: final[0][x],
                    //   isLiked: that.state.islikedflag,
                    // })
                   }
                })
              })
              // console.log('islikedflag::',that.state.islikedflag)        
            
          } catch (err) {
            console.log("err::", err)
            var errorObj = {
              component: 'KnowYourRightsList',
              method: 'handleClick',
              error: err
            }
            logError(errorObj);
          }
        }
      });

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


  if(!menuItem) {
    return <>
      <ListItem alignItems="flex-start">
        <ListItemAvatar>
          <Avatar
            alt={props.KnowYourRightsObj & props.KnowYourRightsObj.contentName}
          />
        </ListItemAvatar>
        <ListItemText
          primary={props.KnowYourRightsObj && props.KnowYourRightsObj.contentName}
          className="infotitle"
          secondary={
            <React.Fragment>
              <Typography
                component="span"
                variant="body2"
                className="infodesc"
                color="textPrimary"
              >
                {props.KnowYourRightsObj.shortDesc}
              </Typography>
              {props.KnowYourRightsObj.hasChild &&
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
              }
            </React.Fragment>
          }
        />
      </ListItem>
      <Divider variant="inset" component="li" />
    </>;
  }


  return (
    <>
      <ListItem alignItems="flex-start">
        <ListItemAvatar>
          <Avatar
            alt={menuItem & menuItem.title ? menuItem.title : ""}
            src={menuItem.logoURL ? getHttpsUrl(menuItem.logoURL) : ""}
          />
        </ListItemAvatar>
        <ListItemText
          primary={menuItem && menuItem.title}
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


export default connect(mapStateToProps, { setSelectedComponentObject })(withTranslation()(KnowYourRightsList));