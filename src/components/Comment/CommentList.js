import React from "react";
import { withTranslation } from "react-i18next";
import { connect } from "react-redux";
import { makeStyles } from "@material-ui/core/styles";
import Grid from "@material-ui/core/Grid";
import List from "@material-ui/core/List";
import imgUrl from "../../assets/images/imageUrl";
import ListItem from "@material-ui/core/ListItem";
import Divider from "@material-ui/core/Divider";
import ListItemText from "@material-ui/core/ListItemText";
import ListItemAvatar from "@material-ui/core/ListItemAvatar";
import Avatar from "@material-ui/core/Avatar";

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

function CommentList(props) {
  const classes = useStyles();
  const { t } = props;
  return (
    <List className={classes.root}>
      {props.islimit == true
        ? props.commentList?.slice(0, 2).map((commentObj) => {
            return commentObj.comment ? (
              <>
                <Grid
                  container
                  spacing={4}
                  className="gridcontainer getstartedsection mt-0px getinfolistholder border-none"
                >
                  <Grid item xs={2} className="pt-0px">
                    <p className="zero">
                      {" "}
                      <Avatar className="commentUserImg" />
                    </p>
                  </Grid>
                  <Grid item xs={10} className="getinforightcolumn pt-0px">
                    <p className="chatcommenttext">{commentObj.comment}</p>
                  </Grid>
                </Grid>
              </>
            ) : (
              ""
            );
          })
        : props.commentList?.slice(2).map((commentObj) => {
            return commentObj.comment ? (
              <>
                <Grid
                  container
                  spacing={4}
                  className="gridcontainer getstartedsection mt-0px getinfolistholder border-none"
                >
                  <Grid item xs={2} className="pt-0px">
                    <p className="zero">
                      {" "}
                      <Avatar className="commentUserImg" />
                    </p>
                  </Grid>
                  <Grid item xs={10} className="getinforightcolumn pt-0px">
                    <p className="chatcommenttext">{commentObj.comment}</p>
                  </Grid>
                </Grid>
              </>
            ) : (
              ""
            );
          })}
    </List>
  );
}

const mapStateToProps = (state) => {
  let { storeState } = state;
  return {
    communityuid: storeState.communityId,
    langId: storeState.langId,
    componentbgcolor: storeState.componentbgcolor,
  };
};

const transKnowYourRightsDetail = withTranslation()(CommentList);
export default connect(mapStateToProps, {})(transKnowYourRightsDetail);
