import React from "react";
import { useHistory } from "react-router-dom";
import { makeStyles } from "@material-ui/core/styles";
import { withTranslation } from "react-i18next";
import { connect } from "react-redux";
import Grid from "@material-ui/core/Grid";
import Tooltip from "@material-ui/core/Tooltip";
import imgUrl from "../../assets/images/imageUrl";
import { getLsData } from "../../service/lsencryption";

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

function SurveyList(props) {
  const { t } = props;
  const classes = useStyles();
  const { templateID } = props;
  var compcolor = getLsData("componentbgcolor");
  let colorStyles = templateID == 2 ? { color: compcolor } : {};
  let history = useHistory();
  const [open, setOpen] = React.useState(false);

  var imurl = props.serviceObj.iconUrl
    ? getHttpsUrl(props.serviceObj.iconUrl)
    : imgUrl.qaulity;

  const [imgurl, setUrl] = React.useState(imurl);

  function getHttpsUrl(iconurl) {
    let myUrl = null;
    if (iconurl) {
      var spliurtl = iconurl.split("://");
      if (spliurtl) {
        myUrl =
          spliurtl.length > 1
            ? "https://" + spliurtl[1]
            : "https://" + spliurtl[0];
      }
    }
    return myUrl;
  }

  function handleClick() {
    console.log("handleClick>>", props);
    // if (templateID == 1) {
    //   props.openBottomSheet(props.serviceObj)
    // } else {
    history.push({
      pathname: "/layout/SurveyForm",
      state: props.serviceObj,
    });
    // }
  }

  const handleTooltipClose = () => {
    setOpen(false);
  };

  const handleTooltipOpen = () => {
    setOpen(true);
  };

  return (
    templateID == 1 ? (
      <Grid
        key={props.serviceObj.id}
        container
        spacing={0}
        className="gridcontainer getstartedsection mt-15px"
      >
        <Grid item xs={2} className="d-flex justify-content-center">
          <p className="zero d-flex">
            <img src={imgurl} className="serviceImg" />
          </p>
        </Grid>
        <Grid
          item
          xs={8}
          className="getinforightcolumn d-flex justify-content-center"
          onClick={handleClick}
        >
          <p className="forumtitle">{props.serviceObj.name}</p>
        </Grid>
        <span className="servicename">
          <Tooltip
            open={open}
            onClose={handleTooltipClose}
            title={props.serviceObj.description}
            arrow
            placement="top"
          >
            <Grid
              item
              xs={2}
              className="d-flex justify-content-center"
              onClick={handleTooltipOpen}
            >
              <p className="zero d-flex">
                <img className="" src={imgUrl.alerticongrey} />
              </p>
            </Grid>
          </Tooltip>
        </span>
      </Grid>
    ) : (
      <Grid
        key={props.serviceObj.id}
        container
        spacing={0}
        onClick={handleClick}
        className="gridcontainer chatuserlistdiv borderbottomgrey"
      >
        <Grid item xs={2} onClick={handleClick} className="zero">
          <p className="zero color-green text-center forumicon">
            <img src={imgurl} className="serviceImg" />
          </p>
        </Grid>
        <Grid item xs={7} onClick={handleClick} className="zero">
          <div className="zero  chatusername" style={colorStyles}>
            <span className="servicename" >{props.serviceObj.name}</span>
            {/* <span className="servicename">
            <Tooltip open={open} onClose={handleTooltipClose} title={props.serviceObj.description} arrow placement="top">
              <InfoIcon onClick={handleTooltipOpen} />
            </Tooltip>
          </span> */}

          </div>
        </Grid>
      </Grid>
    )
  );
}

const mapStateToProps = (state) => {
  let { storeState } = state;
  return {
    templateID:
      getLsData("templateID") != null
        ? getLsData("templateID")
        : storeState.templateID,
    communityuid: storeState.communityId,
    langId: storeState.langId,
    componentbgcolor: storeState.componentbgcolor,
  };
};

const transServicesList = withTranslation()(SurveyList);
export default connect(mapStateToProps, {})(transServicesList);
