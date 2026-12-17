import React, { useState } from "react";
import { useHistory } from "react-router-dom";
import { makeStyles } from "@material-ui/core/styles";
import Divider from "@material-ui/core/Divider";
import Typography from "@material-ui/core/Typography";
import Link from "@material-ui/core/Link";
import ShareIcon from '@material-ui/icons/Share';
import Accordion from "@material-ui/core/Accordion";
import AccordionDetails from "@material-ui/core/AccordionDetails";
import AccordionSummary from "@material-ui/core/AccordionSummary";
import ExpandMoreIcon from "@material-ui/icons/ExpandMore";
import Slider from "react-slick";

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

export default function InformationDetailsList(props) {
  const classes = useStyles();
  let history = useHistory();
  let menuItem  = props.KnowYourRightsObj.contentList[0];
  var imgobj = "";
  if(props.KnowYourRightsObj.contentList[0].infographics){

    imgobj = props.KnowYourRightsObj.contentList[0].infographics.image[0];
  }
  
  const [dispImg, setDispImg] = useState(imgobj);
  // if(props.KnowYourRightsObj.contentList[0].infographics){
  //   setDispImg(props.KnowYourRightsObj.contentList[0].infographics.image[0])
  // }

  function handleClick() {
    console.log('InformationDetailsList handleClick>>', props)
    history.push({
      pathname: "/layout2/InformationDetails",
      state: props.KnowYourRightsObj,
    });
  }
  var settings = {
    dots: true,
    infinite: true,
    speed: 500,
    slidesToShow: 4,
    swipeToSlide: true,
    adaptiveHeight: true,
    slidesToScroll: 4,
    fade: false,
  };
  let contentView;
  if(menuItem.shortDesc) 
  {
    contentView = <div  className="content" dangerouslySetInnerHTML={{__html: menuItem.shortDesc}}></div>
  } 
  if (menuItem.infographics){
    
    contentView = 
    <div  className="content">
      {/* this.dispImg={menuItem.infographics.image[0]} */}
      <img src={dispImg} className='imgFrame' style={{width: '100%'}}/>
        <Slider {...settings} className="slider">
          {menuItem.infographics.image.map(imgUrl => (
            <img src={imgUrl} onClick={() => setDispImg(imgUrl)}/>
          ))}
        </Slider>
    </div>
  }


function clickme() {
  console.log(props)
  props.toggleSocialDialogBox(true);
}
console.log("DetailsListProps : ", props);
  return (
    
    <>
    <Accordion>
        <AccordionSummary
          expandIcon={<ExpandMoreIcon />}
          aria-controls="panel1a-content"
          id="panel1a-header"
          className="accordTitle"
        >
          <Typography className={classes.heading}>{menuItem.title}</Typography>
        </AccordionSummary>
        <AccordionDetails>
        
          <Typography style={{margin: '0px auto'}}>
              {contentView}
          </Typography>
          <p className="sharelink">
          <Link onClick= {()=> props.toggleSocialDialogBox(true, contentView)}>
                              <ShareIcon /> Share
                            </Link>
          </p>
        </AccordionDetails>
      </Accordion>
      
      <Divider variant="inset" component="li" />
    </>
  );
}
